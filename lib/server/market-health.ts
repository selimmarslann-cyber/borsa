// Market Health Monitor & Freeze Mechanism
// Protects against manipulation, rug-pulls, and liquidity drains

import { db } from '../db'
import { WSPublisher } from './websocket-publisher'
import { auditLogger } from './audit-logger'
import type { MarketStats24h } from '@/types/market'

/**
 * Market Health Status
 */
export type MarketHealthStatus = 'healthy' | 'warning' | 'halted'

/**
 * Market Health Check Result
 */
interface HealthCheckResult {
  status: MarketHealthStatus
  reason?: string
  metrics: {
    priceDrift?: number // Price change percentage in last 3 seconds
    liquidityDrop?: number // Liquidity drop percentage
    spreadPct?: number // Current spread percentage
  }
}

/**
 * Market Health Monitor
 * Monitors markets for anomalies and can freeze trading
 */
class MarketHealthMonitor {
  private lastPrices = new Map<string, { price: number; timestamp: number }>()
  private lastLiquidity = new Map<string, { liquidity: number; timestamp: number }>()
  private haltedMarkets = new Set<string>()

  // Thresholds
  private readonly PRICE_DRIFT_THRESHOLD = 0.10 // 10% price change in 3 seconds
  private readonly PRICE_DRIFT_WINDOW = 3000 // 3 seconds
  private readonly LIQUIDITY_DROP_THRESHOLD = 0.95 // 95% drop (5000 -> 200)
  private readonly MIN_LIQUIDITY_THRESHOLD = 5000 // Minimum liquidity before checking drop
  private readonly SPREAD_THRESHOLD = 0.10 // 10% spread

  /**
   * Check market health
   */
  checkMarketHealth(symbol: string): HealthCheckResult {
    const stats = db.getMarketStats(symbol)
    if (!stats) {
      return {
        status: 'healthy',
        metrics: {},
      }
    }

    const metrics: HealthCheckResult['metrics'] = {}
    const reasons: string[] = []

    // Check if already halted
    if (this.haltedMarkets.has(symbol)) {
      return {
        status: 'halted',
        reason: 'Market manually halted',
        metrics,
      }
    }

    // 1. Price Drift Check
    const priceDrift = this.checkPriceDrift(symbol, stats.last_price)
    metrics.priceDrift = priceDrift

    if (priceDrift > this.PRICE_DRIFT_THRESHOLD) {
      reasons.push(`Price drift: ${(priceDrift * 100).toFixed(2)}% in last 3 seconds`)
    }

    // 2. Liquidity Drop Check
    const liquidityDrop = this.checkLiquidityDrop(symbol, stats.effective_liquidity_usd || 0)
    metrics.liquidityDrop = liquidityDrop

    if (liquidityDrop > this.LIQUIDITY_DROP_THRESHOLD) {
      reasons.push(`Liquidity drop: ${(liquidityDrop * 100).toFixed(2)}%`)
    }

    // 3. Spread Check
    if (stats.spread_pct) {
      metrics.spreadPct = stats.spread_pct
      if (stats.spread_pct > this.SPREAD_THRESHOLD) {
        reasons.push(`Wide spread: ${(stats.spread_pct * 100).toFixed(2)}%`)
      }
    }

    // Determine status
    if (reasons.length > 0) {
      return {
        status: 'halted',
        reason: reasons.join('; '),
        metrics,
      }
    }

    return {
      status: 'healthy',
      metrics,
    }
  }

  /**
   * Check price drift (sudden price movement)
   */
  private checkPriceDrift(symbol: string, currentPrice: number): number {
    const last = this.lastPrices.get(symbol)

    if (!last) {
      this.lastPrices.set(symbol, { price: currentPrice, timestamp: Date.now() })
      return 0
    }

    const timeDiff = Date.now() - last.timestamp

    // Only check within time window
    if (timeDiff > this.PRICE_DRIFT_WINDOW) {
      this.lastPrices.set(symbol, { price: currentPrice, timestamp: Date.now() })
      return 0
    }

    // Calculate price drift percentage
    const drift = Math.abs((currentPrice - last.price) / last.price)

    // Update last price
    this.lastPrices.set(symbol, { price: currentPrice, timestamp: Date.now() })

    return drift
  }

  /**
   * Check liquidity drop (sudden liquidity drain)
   */
  private checkLiquidityDrop(symbol: string, currentLiquidity: number): number {
    const last = this.lastLiquidity.get(symbol)

    if (!last) {
      this.lastLiquidity.set(symbol, { liquidity: currentLiquidity, timestamp: Date.now() })
      return 0
    }

    // Only check if previous liquidity was above threshold
    if (last.liquidity < this.MIN_LIQUIDITY_THRESHOLD) {
      this.lastLiquidity.set(symbol, { liquidity: currentLiquidity, timestamp: Date.now() })
      return 0
    }

    // Calculate drop percentage
    const drop = (last.liquidity - currentLiquidity) / last.liquidity

    // Update last liquidity
    this.lastLiquidity.set(symbol, { liquidity: currentLiquidity, timestamp: Date.now() })

    // Only return drop if it's significant and current liquidity is low
    if (drop > this.LIQUIDITY_DROP_THRESHOLD && currentLiquidity < 1000) {
      return drop
    }

    return 0
  }

  /**
   * Halt market (freeze trading)
   */
  haltMarket(symbol: string, reason: string): void {
    if (this.haltedMarkets.has(symbol)) {
      return // Already halted
    }

    this.haltedMarkets.add(symbol)

    // Update market status in database
    const market = db.getMarket(symbol)
    if (market) {
      db.upsertMarket({
        ...market,
        status: 'maintenance',
      })
    }

    // Publish halt notification via WebSocket
    WSPublisher.publishMarketHalt(symbol, reason)

    // Audit log market halt
    auditLogger.logMarketHalt(symbol, reason)

    console.warn(`⚠️ Market halted: ${symbol} - Reason: ${reason}`)
  }

  /**
   * Resume market (unfreeze trading)
   */
  resumeMarket(symbol: string): void {
    if (!this.haltedMarkets.has(symbol)) {
      return // Not halted
    }

    this.haltedMarkets.delete(symbol)

    // Update market status in database
    const market = db.getMarket(symbol)
    if (market) {
      db.upsertMarket({
        ...market,
        status: 'active',
      })
    }

    // Publish resume notification via WebSocket
    WSPublisher.publishMarketResume(symbol)

    // Audit log market resume
    auditLogger.logMarketResume(symbol)

    console.log(`✅ Market resumed: ${symbol}`)
  }

  /**
   * Check if market is halted
   */
  isHalted(symbol: string): boolean {
    return this.haltedMarkets.has(symbol)
  }

  /**
   * Get all halted markets
   */
  getHaltedMarkets(): string[] {
    return Array.from(this.haltedMarkets)
  }
}

// Singleton instance
export const marketHealthMonitor = new MarketHealthMonitor()


// Background job to recompute 24h market statistics from trades
// Updated with liquidity and spread calculations

import { db } from '../lib/db'
import { calculate24hStats } from '../lib/ohlc'
import {
  calculateBidLiquidity,
  calculateAskLiquidity,
  calculateEffectiveLiquidity,
  calculateSpreadPct,
  getBestPrices,
  isLiquidityRisky,
} from '../lib/liquidity'
import { WSPublisher } from '../lib/server/websocket-publisher'
import { cache } from '../lib/server/cache'
import { marketHealthMonitor } from '../lib/server/market-health'
import type { MarketStats24h, Orderbook } from '../types/market'

// Helper to get orderbook snapshot (use db or direct orderbook access)
// In production, replace with actual orderbook service/database access
async function fetchOrderbookSnapshot(marketSymbol: string): Promise<Orderbook> {
  try {
    // For now, use the orderbook API endpoint logic directly
    // In production, this should access orderbook database directly
    
    // Get current price from stats
    const stats = db.getMarketStats(marketSymbol)
    const currentPrice = stats?.last_price || 0

    if (currentPrice <= 0) {
      return { bids: [], asks: [] }
    }

    // Generate demo orderbook with liquidity data
    // In production, replace with actual orderbook fetch from database
    const orderbook = generateOrderbookForMarket(currentPrice)
    return orderbook
  } catch (error) {
    console.error(`Error fetching orderbook for ${marketSymbol}:`, error)
    return { bids: [], asks: [] }
  }
}

// Generate orderbook for a market (demo - replace with real orderbook in production)
function generateOrderbookForMarket(currentPrice: number): Orderbook {
  const bids: Array<{ price: number; amount: number }> = []
  const asks: Array<{ price: number; amount: number }> = []

  // Generate bids (below current price)
  for (let i = 20; i > 0; i--) {
    const price = currentPrice * (1 - (i * 0.001))
    const amount = Math.random() * 100 + 10 // More realistic amounts for liquidity calc
    bids.push({ price: parseFloat(price.toFixed(8)), amount: parseFloat(amount.toFixed(8)) })
  }

  // Generate asks (above current price)
  for (let i = 1; i <= 20; i++) {
    const price = currentPrice * (1 + (i * 0.001))
    const amount = Math.random() * 100 + 10
    asks.push({ price: parseFloat(price.toFixed(8)), amount: parseFloat(amount.toFixed(8)) })
  }

  // Sort bids descending, asks ascending
  bids.sort((a, b) => b.price - a.price)
  asks.sort((a, b) => a.price - b.price)

  // Calculate best prices
  const bestBidPrice = bids.length > 0 ? bids[0].price : undefined
  const bestAskPrice = asks.length > 0 ? asks[0].price : undefined

  // Calculate liquidity (within 2% of current price)
  let bidLiquidityUsd = 0
  let askLiquidityUsd = 0

  if (bestBidPrice && currentPrice > 0) {
    const minBidPrice = currentPrice * 0.98 // 2% below
    for (const bid of bids) {
      if (bid.price >= minBidPrice) {
        bidLiquidityUsd += bid.price * bid.amount
      } else {
        break
      }
    }
  }

  if (bestAskPrice && currentPrice > 0) {
    const maxAskPrice = currentPrice * 1.02 // 2% above
    for (const ask of asks) {
      if (ask.price <= maxAskPrice) {
        askLiquidityUsd += ask.price * ask.amount
      } else {
        break
      }
    }
  }

  return {
    bids,
    asks,
    bestBidPrice,
    bestAskPrice,
    bidLiquidityUsd,
    askLiquidityUsd,
  }
}

/**
 * Recompute 24h stats for all active markets
 * This job should be run periodically (e.g., every minute via cron)
 * 
 * Logic:
 * - For each active market:
 *   1. Get trades from last 24h
 *   2. Calculate stats (open, last, high, low, volume, etc.)
 *   3. Upsert to market_stats_24h table
 */
async function recompute24hStats() {
  console.log('🔄 Recomputing 24h market statistics...')
  const startTime = Date.now()

  const markets = db.getAllMarkets().filter((m) => m.status === 'active' || m.active)
  const now = new Date()
  const since24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)

  console.log(`Processing ${markets.length} active markets...`)
  console.log(`Time window: ${since24h.toISOString()} to ${now.toISOString()}\n`)

  let successCount = 0
  let errorCount = 0

  for (const market of markets) {
    try {
      // Get trades from last 24h for this market
      const allTrades = db.getTrades(market.symbol)
      const trades24h = allTrades.filter(
        (t) => (t.executed_at || t.timestamp) >= since24h
      )

      // Calculate 24h stats
      const stats = calculate24hStats(market.symbol, trades24h)

      // Get previous stats for liquidity risk detection
      const previousStats = db.getMarketStats(market.symbol)
      const previousEffectiveLiquidity = previousStats?.effective_liquidity_usd

      // Fetch orderbook snapshot for liquidity and spread calculations
      const orderbook = await fetchOrderbookSnapshot(market.symbol)
      
      // Calculate best prices
      const { bestBidPrice, bestAskPrice } = getBestPrices(orderbook)
      
      // Calculate liquidity (within 2% of last price)
      const bidLiquidityUsd = bestBidPrice && stats.last_price > 0
        ? calculateBidLiquidity(orderbook, stats.last_price)
        : 0
      
      const askLiquidityUsd = bestAskPrice && stats.last_price > 0
        ? calculateAskLiquidity(orderbook, stats.last_price)
        : 0
      
      // Calculate effective liquidity (minimum of bid and ask)
      const effectiveLiquidityUsd = calculateEffectiveLiquidity(
        bidLiquidityUsd,
        askLiquidityUsd
      )
      
      // Calculate spread percentage
      const spreadPct = bestBidPrice && bestAskPrice && stats.last_price > 0
        ? calculateSpreadPct(bestBidPrice, bestAskPrice, stats.last_price)
        : Infinity
      
      // Check if liquidity is risky
      const isLiquidityRiskyFlag = isLiquidityRisky(
        effectiveLiquidityUsd,
        previousEffectiveLiquidity
      )

      // Build market stats object with liquidity and spread data
      const marketStats: MarketStats24h = {
        id: `${market.id}-stats-${Date.now()}`,
        market_id: market.id,
        market_symbol: market.symbol,
        base_symbol: market.base_symbol,
        quote_symbol: market.quote_symbol,
        last_price: stats.last_price,
        open_24h: stats.open_24h,
        price_change_abs: stats.price_change_abs,
        price_change_pct: stats.price_change_pct,
        high_24h: stats.high_24h,
        low_24h: stats.low_24h,
        volume_24h_base: stats.volume_24h_base,
        volume_24h_quote: stats.volume_24h_quote,
        trades_24h: stats.trades_24h,
        // Liquidity & Spread data
        best_bid_price: bestBidPrice,
        best_ask_price: bestAskPrice,
        bid_liquidity_usd: bidLiquidityUsd,
        ask_liquidity_usd: askLiquidityUsd,
        effective_liquidity_usd: effectiveLiquidityUsd,
        spread_pct: spreadPct,
        is_liquidity_risky: isLiquidityRiskyFlag,
        updated_at: now,
      }

      // Upsert market stats
      db.upsertMarketStats(marketStats)

      // Update cache
      cache.setTicker(market.symbol, marketStats)

      // Publish ticker update via WebSocket
      WSPublisher.publishTicker(market.symbol, marketStats)

      // Check market health
      const health = marketHealthMonitor.checkMarketHealth(market.symbol)
      if (health.status === 'halted' && health.reason) {
        marketHealthMonitor.haltMarket(market.symbol, health.reason)
      }

      successCount++
      console.log(
        `  ✅ ${market.symbol.padEnd(12)} | ` +
        `Price: $${stats.last_price.toFixed(8).padStart(12)} | ` +
        `Change: ${stats.price_change_pct >= 0 ? '+' : ''}${stats.price_change_pct.toFixed(2)}% | ` +
        `Volume: $${stats.volume_24h_quote.toFixed(2).padStart(12)} | ` +
        `Liquidity: $${effectiveLiquidityUsd.toFixed(2).padStart(10)} | ` +
        `Spread: ${spreadPct === Infinity ? 'N/A' : spreadPct.toFixed(2) + '%'.padStart(6)} | ` +
        `${isLiquidityRiskyFlag ? '⚠️ RISKY' : ''}`
      )
    } catch (error) {
      errorCount++
      console.error(`  ❌ Error processing ${market.symbol}:`, error)
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2)
  console.log(`\n📊 Summary:`)
  console.log(`  ✅ Success: ${successCount}`)
  console.log(`  ❌ Errors: ${errorCount}`)
  console.log(`  ⏱️  Duration: ${duration}s`)
  console.log('\n✅ 24h stats recomputation completed!')
}

// Run if executed directly (via tsx)
recompute24hStats().catch((error) => {
  console.error('Error recomputing stats:', error)
  process.exit(1)
})

// In production, you would set up a cron job to call this function periodically:
// Example with node-cron:
// import cron from 'node-cron'
// cron.schedule('*/1 * * * *', recompute24hStats) // Every minute

export { recompute24hStats }


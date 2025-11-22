// Global Cache Layer
// Caches market data, bridge routes, and swap quotes

import type { PriceConsensus } from '@/lib/market/MarketOrchestrator'
import type { OptimizedSwapRoute } from '@/types/swap'
import type { BridgeRoute } from '@/types/bridge'

/**
 * Cache Entry with TTL
 */
interface CacheEntry<T> {
  data: T
  expiresAt: number
}

/**
 * Global Cache Manager
 * In-memory cache (production: use Redis/Upstash)
 */
class GlobalCache {
  // Market data cache
  private marketDataCache = new Map<string, CacheEntry<PriceConsensus>>()

  // Swap route cache
  private swapRouteCache = new Map<string, CacheEntry<OptimizedSwapRoute>>()

  // Bridge route cache
  private bridgeRouteCache = new Map<string, CacheEntry<BridgeRoute>>()

  // Market stats cache
  private marketStatsCache = new Map<string, CacheEntry<any>>()

  // TTL in milliseconds
  private readonly MARKET_DATA_TTL = 30000 // 30 seconds
  private readonly SWAP_ROUTE_TTL = 10000 // 10 seconds
  private readonly BRIDGE_ROUTE_TTL = 60000 // 60 seconds
  private readonly MARKET_STATS_TTL = 5000 // 5 seconds

  /**
   * Get market data from cache
   */
  getMarketData(key: string): PriceConsensus | null {
    const entry = this.marketDataCache.get(key)
    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.marketDataCache.delete(key)
      return null
    }

    return entry.data
  }

  /**
   * Set market data cache
   */
  setMarketData(key: string, data: PriceConsensus): void {
    this.marketDataCache.set(key, {
      data,
      expiresAt: Date.now() + this.MARKET_DATA_TTL,
    })
  }

  /**
   * Get swap route from cache
   */
  getSwapRoute(key: string): OptimizedSwapRoute | null {
    const entry = this.swapRouteCache.get(key)
    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.swapRouteCache.delete(key)
      return null
    }

    return entry.data
  }

  /**
   * Set swap route cache
   */
  setSwapRoute(key: string, route: OptimizedSwapRoute): void {
    this.swapRouteCache.set(key, {
      data: route,
      expiresAt: Date.now() + this.SWAP_ROUTE_TTL,
    })
  }

  /**
   * Get bridge route from cache
   */
  getBridgeRoute(key: string): BridgeRoute | null {
    const entry = this.bridgeRouteCache.get(key)
    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.bridgeRouteCache.delete(key)
      return null
    }

    return entry.data
  }

  /**
   * Set bridge route cache
   */
  setBridgeRoute(key: string, route: BridgeRoute): void {
    this.bridgeRouteCache.set(key, {
      data: route,
      expiresAt: Date.now() + this.BRIDGE_ROUTE_TTL,
    })
  }

  /**
   * Get market stats from cache
   */
  getMarketStats(key: string): any | null {
    const entry = this.marketStatsCache.get(key)
    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.marketStatsCache.delete(key)
      return null
    }

    return entry.data
  }

  /**
   * Set market stats cache
   */
  setMarketStats(key: string, stats: any): void {
    this.marketStatsCache.set(key, {
      data: stats,
      expiresAt: Date.now() + this.MARKET_STATS_TTL,
    })
  }

  /**
   * Clear cache for key
   */
  clear(key: string): void {
    this.marketDataCache.delete(key)
    this.swapRouteCache.delete(key)
    this.bridgeRouteCache.delete(key)
    this.marketStatsCache.delete(key)
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    this.marketDataCache.clear()
    this.swapRouteCache.clear()
    this.bridgeRouteCache.clear()
    this.marketStatsCache.clear()
  }
}

// Singleton instance
export const globalCache = new GlobalCache()


// Cache Layer for Market Data
// Reduces latency by caching frequently accessed data

import type { MarketStats24h, Kline } from '@/types/market'
import type { OrderbookEntry } from '@/types/market'

/**
 * Cache Entry with TTL
 */
interface CacheEntry<T> {
  data: T
  expiresAt: number
}

/**
 * Cache Manager
 * In-memory cache for market data (production: use Redis)
 */
class CacheManager {
  // Ticker cache (24h stats)
  private tickerCache = new Map<string, CacheEntry<MarketStats24h>>()

  // Kline cache (OHLC candles)
  private klineCache = new Map<string, CacheEntry<Kline[]>>()

  // Orderbook snapshot cache
  private orderbookCache = new Map<string, CacheEntry<{ bids: OrderbookEntry[]; asks: OrderbookEntry[]; version: number }>>()

  // TTL in milliseconds
  private readonly TICKER_TTL = 1000 // 1 second
  private readonly KLINE_TTL = 5000 // 5 seconds
  private readonly ORDERBOOK_TTL = 1000 // 1 second

  /**
   * Get ticker (24h stats) from cache
   */
  getTicker(symbol: string): MarketStats24h | null {
    const entry = this.tickerCache.get(symbol)
    if (!entry) {
      return null
    }

    if (Date.now() > entry.expiresAt) {
      this.tickerCache.delete(symbol)
      return null
    }

    return entry.data
  }

  /**
   * Set ticker cache
   */
  setTicker(symbol: string, stats: MarketStats24h): void {
    this.tickerCache.set(symbol, {
      data: stats,
      expiresAt: Date.now() + this.TICKER_TTL,
    })
  }

  /**
   * Get klines from cache
   */
  getKlines(symbol: string, interval: string): Kline[] | null {
    const key = `${symbol}:${interval}`
    const entry = this.klineCache.get(key)
    if (!entry) {
      return null
    }

    if (Date.now() > entry.expiresAt) {
      this.klineCache.delete(key)
      return null
    }

    return entry.data
  }

  /**
   * Set klines cache
   */
  setKlines(symbol: string, interval: string, klines: Kline[]): void {
    const key = `${symbol}:${interval}`
    this.klineCache.set(key, {
      data: klines,
      expiresAt: Date.now() + this.KLINE_TTL,
    })
  }

  /**
   * Get orderbook snapshot from cache
   */
  getOrderbookSnapshot(symbol: string): { bids: OrderbookEntry[]; asks: OrderbookEntry[]; version: number } | null {
    const entry = this.orderbookCache.get(symbol)
    if (!entry) {
      return null
    }

    if (Date.now() > entry.expiresAt) {
      this.orderbookCache.delete(symbol)
      return null
    }

    return entry.data
  }

  /**
   * Set orderbook snapshot cache
   */
  setOrderbookSnapshot(symbol: string, snapshot: { bids: OrderbookEntry[]; asks: OrderbookEntry[]; version: number }): void {
    this.orderbookCache.set(symbol, {
      data: snapshot,
      expiresAt: Date.now() + this.ORDERBOOK_TTL,
    })
  }

  /**
   * Clear cache for symbol
   */
  clearSymbol(symbol: string): void {
    this.tickerCache.delete(symbol)
    this.orderbookCache.delete(symbol)
    
    // Clear all kline intervals for this symbol
    for (const key of this.klineCache.keys()) {
      if (key.startsWith(`${symbol}:`)) {
        this.klineCache.delete(key)
      }
    }
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    this.tickerCache.clear()
    this.klineCache.clear()
    this.orderbookCache.clear()
  }
}

// Singleton instance
export const cache = new CacheManager()


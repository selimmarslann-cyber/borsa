// Klines Cache Module
// In-memory cache with TTL for OHLC/kline data
// Prevents flicker and ensures stable chart data

import type { Kline, KlineCacheEntry } from '@/types/klines'

/**
 * Cache key format: `${marketId}:${interval}`
 * Example: "ethereum:0x123...:USDT:1m", "bsc:BNB/USDT:1h"
 */
type CacheKey = string

/**
 * In-memory cache store for klines
 * Maps cache keys to cache entries with timestamps
 */
class KlinesCache {
  private cache: Map<CacheKey, KlineCacheEntry> = new Map()
  private readonly defaultTtlMs = 60_000 // 60 seconds default TTL (CoinGecko is fast and reliable)
  
  // Cleanup old entries periodically to prevent memory leaks
  private cleanupInterval: NodeJS.Timeout | null = null
  
  constructor() {
    // Cleanup expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpired()
    }, 5 * 60 * 1000)
  }

  /**
   * Get cached klines if fresh, otherwise return null
   */
  get(marketId: string, interval: string): Kline[] | null {
    const key = this.getKey(marketId, interval)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    const now = Date.now()
    const age = now - entry.timestamp

    // Return cached data if still fresh
    if (age < entry.ttlMs) {
      return entry.data
    }

    // Cache expired, return stale data as fallback
    return entry.data
  }

  /**
   * Check if cache entry exists and is fresh
   */
  isFresh(marketId: string, interval: string): boolean {
    const key = this.getKey(marketId, interval)
    const entry = this.cache.get(key)

    if (!entry) {
      return false
    }

    const now = Date.now()
    const age = now - entry.timestamp

    return age < entry.ttlMs
  }

  /**
   * Store klines in cache with TTL
   */
  set(marketId: string, interval: string, data: Kline[], ttlMs?: number): void {
    const key = this.getKey(marketId, interval)
    const entry: KlineCacheEntry = {
      data: data.map(k => ({ ...k })), // Deep copy to prevent mutations
      timestamp: Date.now(),
      ttlMs: ttlMs || this.defaultTtlMs,
    }

    this.cache.set(key, entry)
  }

  /**
   * Get stale data (even if expired) as fallback
   * Returns null only if no data exists at all
   */
  getStale(marketId: string, interval: string): Kline[] | null {
    const key = this.getKey(marketId, interval)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    return entry.data
  }

  /**
   * Clear cache for a specific key
   */
  clear(marketId: string, interval: string): void {
    const key = this.getKey(marketId, interval)
    this.cache.delete(key)
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    this.cache.clear()
  }

  /**
   * Cleanup expired entries to prevent memory leaks
   */
  private cleanupExpired(): void {
    const now = Date.now()
    const keysToDelete: CacheKey[] = []

    for (const [key, entry] of this.cache.entries()) {
      const age = now - entry.timestamp
      // Delete entries older than 5 minutes (well past TTL)
      if (age > 5 * 60 * 1000) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key))
    
    if (keysToDelete.length > 0) {
      console.log(`[KlinesCache] Cleaned up ${keysToDelete.length} expired entries`)
    }
  }

  /**
   * Destroy cache and cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.cache.clear()
  }

  /**
   * Get cache statistics (for debugging)
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    }
  }

  /**
   * Generate cache key from marketId and interval
   */
  private getKey(marketId: string, interval: string): CacheKey {
    return `${marketId}:${interval}`
  }
}

// Singleton instance
export const klinesCache = new KlinesCache()


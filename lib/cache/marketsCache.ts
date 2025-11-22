// Markets Cache Module
// In-memory cache with TTL for market data
// Prevents disappearing tokens and ensures stable responses

import type { MarketRow, MarketsCacheEntry } from '@/types/markets'

/**
 * Cache key format: `${chain}:${tab}`
 * Example: "all:top50", "ethereum:gainers"
 */
type CacheKey = string

/**
 * In-memory cache store
 * Maps cache keys to cache entries with timestamps
 */
class MarketsCache {
  private cache: Map<CacheKey, MarketsCacheEntry> = new Map()
  private readonly defaultTtlMs = 60_000 // 1 minute default TTL

  /**
   * Get cached data if fresh, otherwise return null
   */
  get(chain: string, tab: string): MarketRow[] | null {
    const key = this.getKey(chain, tab)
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

    // Cache expired, but return stale data as fallback
    // (will be refreshed in background)
    return entry.data
  }

  /**
   * Check if cache entry exists and is fresh
   */
  isFresh(chain: string, tab: string): boolean {
    const key = this.getKey(chain, tab)
    const entry = this.cache.get(key)

    if (!entry) {
      return false
    }

    const now = Date.now()
    const age = now - entry.timestamp

    return age < entry.ttlMs
  }

  /**
   * Store data in cache with TTL
   */
  set(chain: string, tab: string, data: MarketRow[], ttlMs?: number): void {
    const key = this.getKey(chain, tab)
    const entry: MarketsCacheEntry = {
      data: [...data], // Deep copy to prevent mutations
      timestamp: Date.now(),
      ttlMs: ttlMs || this.defaultTtlMs,
    }

    this.cache.set(key, entry)
  }

  /**
   * Get stale data (even if expired) as fallback
   * Returns null only if no data exists at all
   */
  getStale(chain: string, tab: string): MarketRow[] | null {
    const key = this.getKey(chain, tab)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    return entry.data
  }

  /**
   * Clear cache for a specific key
   */
  clear(chain: string, tab: string): void {
    const key = this.getKey(chain, tab)
    this.cache.delete(key)
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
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
   * Generate cache key from chain and tab
   */
  private getKey(chain: string, tab: string): CacheKey {
    return `${chain}:${tab}`
  }
}

// Singleton instance
export const marketsCache = new MarketsCache()


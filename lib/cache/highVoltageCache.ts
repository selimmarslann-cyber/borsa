// High Voltage Cache Module
// In-memory cache with TTL for High Voltage scanner data
// Prevents excessive external API calls and ensures stable responses

import type { HighVoltageToken } from '@/types/highVoltage'

/**
 * Cache key format: `${chain}:${timeframe}`
 * Example: "all:1h", "solana:24h"
 */
type CacheKey = string

/**
 * Cache entry structure
 */
interface HighVoltageCacheEntry {
  data: HighVoltageToken[]
  timestamp: number     // Unix timestamp when cached
  ttlMs: number         // Time to live in milliseconds
}

/**
 * In-memory cache store for High Voltage tokens
 */
class HighVoltageCache {
  private cache: Map<CacheKey, HighVoltageCacheEntry> = new Map()
  private readonly defaultTtlMs = 30_000 // 30 seconds default TTL (more frequent than Markets)

  /**
   * Get cached data if fresh, otherwise return null
   */
  get(chain: string, timeframe: string): HighVoltageToken[] | null {
    const key = this.getKey(chain, timeframe)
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
  isFresh(chain: string, timeframe: string): boolean {
    const key = this.getKey(chain, timeframe)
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
  set(chain: string, timeframe: string, data: HighVoltageToken[], ttlMs?: number): void {
    const key = this.getKey(chain, timeframe)
    const entry: HighVoltageCacheEntry = {
      data: data.map(t => ({ ...t })), // Deep copy to prevent mutations
      timestamp: Date.now(),
      ttlMs: ttlMs || this.defaultTtlMs,
    }

    this.cache.set(key, entry)
  }

  /**
   * Get stale data (even if expired) as fallback
   * Returns null only if no data exists at all
   */
  getStale(chain: string, timeframe: string): HighVoltageToken[] | null {
    const key = this.getKey(chain, timeframe)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    return entry.data
  }

  /**
   * Clear cache for a specific key
   */
  clear(chain: string, timeframe: string): void {
    const key = this.getKey(chain, timeframe)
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
   * Generate cache key from chain and timeframe
   */
  private getKey(chain: string, timeframe: string): CacheKey {
    return `${chain}:${timeframe}`
  }
}

// Singleton instance
export const highVoltageCache = new HighVoltageCache()


// Unit Tests for MarketsCache
// Tests cache functionality, TTL, and stale data fallback

import { marketsCache } from '@/lib/cache/marketsCache'
import type { MarketRow } from '@/types/markets'

describe('MarketsCache', () => {
  beforeEach(() => {
    // Clear cache before each test
    marketsCache.clearAll()
  })

  const mockMarket: MarketRow = {
    id: 'test-1',
    symbol: 'BTC/USDT',
    baseSymbol: 'BTC',
    quoteSymbol: 'USDT',
    name: 'Bitcoin',
    price: 50000,
    change24h: 2.5,
    volume24h: 1000000,
    liquidityUsd: 5000000,
    chain: 'ethereum',
    dex: 'uniswap',
    risk: 'Low',
    listedAt: new Date().toISOString(),
  }

  describe('get and set', () => {
    it('should return null for non-existent cache entry', () => {
      const result = marketsCache.get('ethereum', 'top50')
      expect(result).toBeNull()
    })

    it('should store and retrieve cached data', () => {
      const markets = [mockMarket]
      marketsCache.set('ethereum', 'top50', markets)

      const result = marketsCache.get('ethereum', 'top50')
      expect(result).toEqual(markets)
    })

    it('should return fresh data within TTL', () => {
      const markets = [mockMarket]
      marketsCache.set('ethereum', 'top50', markets, 60000) // 1 minute TTL

      const result = marketsCache.get('ethereum', 'top50')
      expect(result).toEqual(markets)
      expect(marketsCache.isFresh('ethereum', 'top50')).toBe(true)
    })
  })

  describe('isFresh', () => {
    it('should return false for non-existent entry', () => {
      expect(marketsCache.isFresh('ethereum', 'top50')).toBe(false)
    })

    it('should return true for fresh cache entry', () => {
      marketsCache.set('ethereum', 'top50', [mockMarket], 60000)
      expect(marketsCache.isFresh('ethereum', 'top50')).toBe(true)
    })
  })

  describe('getStale', () => {
    it('should return stale data even after TTL expires', () => {
      const markets = [mockMarket]
      marketsCache.set('ethereum', 'top50', markets, 1) // 1ms TTL - expires immediately

      // Wait for TTL to expire
      return new Promise((resolve) => {
        setTimeout(() => {
          const stale = marketsCache.getStale('ethereum', 'top50')
          expect(stale).toEqual(markets)
          resolve(undefined)
        }, 10)
      })
    })

    it('should return null if no data exists', () => {
      const stale = marketsCache.getStale('ethereum', 'top50')
      expect(stale).toBeNull()
    })
  })

  describe('clear', () => {
    it('should clear specific cache entry', () => {
      marketsCache.set('ethereum', 'top50', [mockMarket])
      marketsCache.set('bsc', 'top50', [mockMarket])

      marketsCache.clear('ethereum', 'top50')

      expect(marketsCache.get('ethereum', 'top50')).toBeNull()
      expect(marketsCache.get('bsc', 'top50')).toEqual([mockMarket])
    })
  })

  describe('clearAll', () => {
    it('should clear all cache entries', () => {
      marketsCache.set('ethereum', 'top50', [mockMarket])
      marketsCache.set('bsc', 'top50', [mockMarket])

      marketsCache.clearAll()

      expect(marketsCache.get('ethereum', 'top50')).toBeNull()
      expect(marketsCache.get('bsc', 'top50')).toBeNull()
    })
  })

  describe('getStats', () => {
    it('should return cache statistics', () => {
      marketsCache.set('ethereum', 'top50', [mockMarket])
      marketsCache.set('bsc', 'top50', [mockMarket])

      const stats = marketsCache.getStats()
      expect(stats.size).toBe(2)
      expect(stats.keys).toContain('ethereum:top50')
      expect(stats.keys).toContain('bsc:top50')
    })
  })
})


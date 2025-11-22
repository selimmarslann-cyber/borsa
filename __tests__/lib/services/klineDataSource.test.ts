// Unit Tests for KlineDataSource
// Tests kline fetching, normalization, and error handling

import { klineDataSource } from '@/lib/services/klineDataSource'
import type { Kline } from '@/types/klines'

// Mock fetch globally
global.fetch = jest.fn()

describe('KlineDataSource', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('fetchKlines', () => {
    it('should normalize symbol format', async () => {
      const mockBinanceResponse = [
        [
          1609459200000, // openTime
          '50000.00',   // open
          '51000.00',   // high
          '49000.00',   // low
          '50500.00',   // close
          '100.5',      // volume
          1609545600000, // closeTime
          '5000000',    // quote volume
          1000,         // trades
          '50.5',       // taker buy base
          '2500000',    // taker buy quote
          '0',          // ignore
        ],
      ]

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBinanceResponse,
      })

      const result = await klineDataSource.fetchKlines({
        symbol: 'BTC/USDT', // Should normalize to BTCUSDT
        interval: '1h',
        limit: 1,
      })

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('BTCUSDT'),
        expect.any(Object)
      )
      expect(result.length).toBe(1)
      expect(result[0]).toMatchObject({
        openTime: 1609459200000,
        closeTime: 1609545600000,
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100.5,
      })
    })

    it('should return empty array on fetch error', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      )

      const result = await klineDataSource.fetchKlines({
        symbol: 'BTCUSDT',
        interval: '1h',
        limit: 1,
      })

      expect(result).toEqual([])
    })

    it('should return empty array on API error response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })

      const result = await klineDataSource.fetchKlines({
        symbol: 'BTCUSDT',
        interval: '1h',
        limit: 1,
      })

      expect(result).toEqual([])
    })

    it('should handle timeout', async () => {
      // Mock a fetch that never resolves (simulating timeout)
      ;(global.fetch as jest.Mock).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            // Never resolve - simulate timeout
            setTimeout(() => {
              resolve({
                ok: true,
                json: async () => [],
              })
            }, 10000) // Longer than 5s timeout
          })
      )

      const result = await klineDataSource.fetchKlines({
        symbol: 'BTCUSDT',
        interval: '1h',
        limit: 1,
      })

      // Should return empty array due to timeout
      expect(result).toEqual([])
    }, 10000) // Increase test timeout

    it('should normalize multiple klines', async () => {
      const mockBinanceResponse = [
        [
          1609459200000,
          '50000.00',
          '51000.00',
          '49000.00',
          '50500.00',
          '100.5',
          1609545600000,
          '5000000',
          1000,
          '50.5',
          '2500000',
          '0',
        ],
        [
          1609545600000,
          '50500.00',
          '51500.00',
          '50000.00',
          '51000.00',
          '120.5',
          1609632000000,
          '6000000',
          1200,
          '60.5',
          '3000000',
          '0',
        ],
      ]

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBinanceResponse,
      })

      const result = await klineDataSource.fetchKlines({
        symbol: 'BTCUSDT',
        interval: '1h',
        limit: 2,
      })

      expect(result.length).toBe(2)
      expect(result[0].close).toBe(50500)
      expect(result[1].close).toBe(51000)
    })
  })
})


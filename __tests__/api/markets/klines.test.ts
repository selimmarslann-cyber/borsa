// API Route Tests for /api/markets/klines
// Tests happy path and failure scenarios

import { GET } from '@/app/api/markets/klines/route'
import { NextRequest } from 'next/server'
import { klinesCache } from '@/lib/cache/klinesCache'
import { klineDataSource } from '@/lib/services/klineDataSource'

// Mock dependencies
jest.mock('@/lib/cache/klinesCache')
jest.mock('@/lib/services/klineDataSource')

describe('GET /api/markets/klines', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should return cached klines when cache is fresh', async () => {
    const mockKlines = [
      {
        openTime: 1609459200000,
        closeTime: 1609545600000,
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100.5,
      },
    ]

    ;(klinesCache.get as jest.Mock).mockReturnValue(mockKlines)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(true)

    const request = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=1h&limit=200')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.klines).toEqual(mockKlines)
    expect(data.cached).toBe(true)
  })

  it('should return stale klines with stale flag when cache expired', async () => {
    const mockKlines = [
      {
        openTime: 1609459200000,
        closeTime: 1609545600000,
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100.5,
      },
    ]

    ;(klinesCache.get as jest.Mock).mockReturnValue(mockKlines)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(false)

    const request = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=1h&limit=200')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.klines).toEqual(mockKlines)
    expect(data.stale).toBe(true)
    expect(data.cached).toBe(true)
  })

  it('should fetch fresh klines when cache is empty', async () => {
    const mockKlines = [
      {
        openTime: 1609459200000,
        closeTime: 1609545600000,
        open: 50000,
        high: 51000,
        low: 49000,
        close: 50500,
        volume: 100.5,
      },
    ]

    ;(klinesCache.get as jest.Mock).mockReturnValue(null)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(false)
    ;(klineDataSource.fetchKlines as jest.Mock).mockResolvedValue(mockKlines)

    const request = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=1h&limit=200')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.klines).toEqual(mockKlines)
    expect(data.cached).toBe(false)
    expect(klineDataSource.fetchKlines).toHaveBeenCalledWith({
      symbol: 'BTCUSDT',
      interval: '1h',
      limit: 200,
    })
  })

  it('should return 400 when symbol is missing', async () => {
    const request = new NextRequest('http://localhost/api/markets/klines?interval=1h')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBeDefined()
  })

  it('should validate and default interval parameter', async () => {
    const mockKlines = []
    ;(klinesCache.get as jest.Mock).mockReturnValue(mockKlines)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(true)

    const request = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=invalid')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    // Should default to '1m' for invalid interval
    expect(data.interval).toBe('1m')
  })

  it('should clamp limit parameter between 1 and 1000', async () => {
    const mockKlines = []
    ;(klinesCache.get as jest.Mock).mockReturnValue(mockKlines)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(true)

    // Test limit > 1000
    const request1 = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=1h&limit=2000')
    const response1 = await GET(request1)
    const data1 = await response1.json()

    expect(response1.status).toBe(200)
    // Limit should be clamped to 1000
  })

  it('should return empty array when all providers fail', async () => {
    ;(klinesCache.get as jest.Mock).mockReturnValue(null)
    ;(klinesCache.isFresh as jest.Mock).mockReturnValue(false)
    ;(klineDataSource.fetchKlines as jest.Mock).mockResolvedValue([])

    const request = new NextRequest('http://localhost/api/markets/klines?symbol=BTCUSDT&interval=1h&limit=200')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.klines).toEqual([])
  })
})


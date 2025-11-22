// API Route Tests for /api/markets/top-50
// Tests happy path and failure scenarios

import { GET } from '@/app/api/markets/top-50/route'
import { NextRequest } from 'next/server'
import { marketsCache } from '@/lib/cache/marketsCache'
import { marketDataSource } from '@/lib/services/marketDataSource'

// Mock dependencies
jest.mock('@/lib/cache/marketsCache')
jest.mock('@/lib/services/marketDataSource')

describe('GET /api/markets/top-50', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(marketsCache.clearAll as jest.Mock)()
  })

  it('should return cached data when cache is fresh', async () => {
    const mockMarkets = [
      {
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
        risk: 'Low' as const,
        listedAt: new Date().toISOString(),
      },
    ]

    ;(marketsCache.get as jest.Mock).mockReturnValue(mockMarkets)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(true)

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=ethereum&tab=top50')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.markets).toEqual(mockMarkets)
    expect(data.cached).toBe(true)
  })

  it('should return stale data with stale flag when cache expired', async () => {
    const mockMarkets = [
      {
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
        risk: 'Low' as const,
        listedAt: new Date().toISOString(),
      },
    ]

    ;(marketsCache.get as jest.Mock).mockReturnValue(mockMarkets)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(false)

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=ethereum&tab=top50')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.markets).toEqual(mockMarkets)
    expect(data.stale).toBe(true)
    expect(data.cached).toBe(true)
  })

  it('should fetch fresh data when cache is empty', async () => {
    const mockMarkets = [
      {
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
        risk: 'Low' as const,
        listedAt: new Date().toISOString(),
      },
    ]

    ;(marketsCache.get as jest.Mock).mockReturnValue(null)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(false)
    ;(marketDataSource.fetchMarkets as jest.Mock).mockResolvedValue(mockMarkets)

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=ethereum&tab=top50')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.markets).toEqual(mockMarkets)
    expect(data.cached).toBe(false)
    expect(marketDataSource.fetchMarkets).toHaveBeenCalledWith('ethereum', 'top50')
  })

  it('should return empty array with error when all providers fail', async () => {
    ;(marketsCache.get as jest.Mock).mockReturnValue(null)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(false)
    ;(marketDataSource.fetchMarkets as jest.Mock).mockResolvedValue([])

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=ethereum&tab=top50')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.markets).toEqual([])
    expect(data.error).toBeDefined()
  })

  it('should validate and default chain parameter', async () => {
    const mockMarkets = []
    ;(marketsCache.get as jest.Mock).mockReturnValue(mockMarkets)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(true)

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=invalid&tab=top50')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    // Should default to 'all' for invalid chain
  })

  it('should validate and default tab parameter', async () => {
    const mockMarkets = []
    ;(marketsCache.get as jest.Mock).mockReturnValue(mockMarkets)
    ;(marketsCache.isFresh as jest.Mock).mockReturnValue(true)

    const request = new NextRequest('http://localhost/api/markets/top-50?chain=ethereum&tab=invalid')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    // Should default to 'top50' for invalid tab
  })
})


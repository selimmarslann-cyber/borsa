// Premium Token Trading Page
// Binance/OKX-style professional trading interface

'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import {
  TokenChartPanel,
  type Candle,
} from '@/components/markets/token'
import type { Candle as CandleType } from '@/components/markets/token/TokenChart'
import { TokenTradePanel } from '@/components/markets/token/TokenTradePanel'
import { OrderBook } from '@/components/markets/token/OrderBook'
import { RecentTrades } from '@/components/markets/token/RecentTrades'
import { TradePanel } from '@/components/markets/token/TradePanel'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useKlines } from '@/hooks/useKlines'
import type { KlineInterval } from '@/types/klines'

interface TokenData {
  chainId: number
  chainName: string
  tokenAddress: string
  symbol: string
  tradingSymbol?: string // e.g., "ETH/USDT"
  name: string
  iconUrl?: string
  priceUsd: number | null
  change24hPct: number | null
  volume24hUsd: number | null
  liquidityUsd: number | null
  marketCapUsd: number | null
  high24h?: number | null
  low24h?: number | null
  listedAt: string | null
  scores?: {
    momentum: number
    safety: number
    hype: number
    overall: number
  }
}

type Timeframe = KlineInterval

export default function TokenTradingPage() {
  const params = useParams()
  const router = useRouter()
  const chainId = Number(params.chainId)
  const tokenAddress = String(params.tokenAddress).toLowerCase()

  const [tokenData, setTokenData] = useState<TokenData | null>(null)
  const [timeframe, setTimeframe] = useState<Timeframe>('15m')
  const [loading, setLoading] = useState(true)
  const isMountedRef = useRef(true)

  // Real-time chart data from Binance/Bybit API
  // Uses React Query for stable, cached data with automatic refetching
  // Normalize symbol: "BTC/USDT" -> "BTCUSDT" for Binance API
  const normalizedSymbol = tokenData?.tradingSymbol 
    ? tokenData.tradingSymbol.replace('/', '')
    : tokenData?.symbol 
    ? `${tokenData.symbol}USDT`
    : null

  const {
    klines,
    isLoading: candlesLoading,
    isError: candlesError,
    isStale,
    error: klinesError,
    refetch: refetchKlines,
  } = useKlines({
    symbol: normalizedSymbol,
    interval: timeframe,
    limit: 200,
    enabled: !!tokenData && tokenData.symbol !== 'TOKEN',
  })

  // Convert Kline[] to Candle[] format for chart component
  const candles: CandleType[] = klines.map((k) => ({
    t: Math.floor(k.openTime / 1000), // Convert ms to seconds
    o: k.open,
    h: k.high,
    l: k.low,
    c: k.close,
    v: k.volume,
  }))

  useEffect(() => {
    isMountedRef.current = true
    
    if (chainId && tokenAddress) {
      fetchTokenData()
    }
    
    return () => {
      isMountedRef.current = false
    }
  }, [chainId, tokenAddress])

  const fetchTokenData = async () => {
    if (!isMountedRef.current) return
    
    setLoading(true)
    try {
      const res = await fetch(`/api/markets/token?chainId=${chainId}&tokenAddress=${tokenAddress}`)
      if (!res.ok) {
        throw new Error('Failed to fetch token data')
      }
      const data = await res.json()
      
      // Only update if component is still mounted
      if (isMountedRef.current) {
        setTokenData(data)
      }
    } catch (error) {
      console.error('Error fetching token data:', error)
      
      // Only set dummy data if component is still mounted
      if (isMountedRef.current) {
        // Fallback to dummy data
        const dummyData: TokenData = {
        chainId: chainId,
        chainName: 'Ethereum',
        tokenAddress: tokenAddress || '0xTOKEN',
        symbol: 'TOKEN',
        name: 'Token',
        iconUrl: undefined,
        priceUsd: 0.0000123,
        change24hPct: 22.15,
        volume24hUsd: 18200000,
        liquidityUsd: 4500000,
        marketCapUsd: 123000000,
        high24h: 0.0000135,
        low24h: 0.0000110,
        listedAt: new Date().toISOString(),
        scores: {
          momentum: 92,
          safety: 78,
          hype: 60,
          overall: 86,
        },
      }
      setTokenData(dummyData)
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false)
      }
    }
  }


  const formatPrice = (price: number | null | undefined): string => {
    if (price === null || price === undefined || price === 0 || isNaN(price)) return '-'
    if (price < 0.0001) return `$${price.toExponential(2)}`
    if (price < 1) return `$${price.toFixed(6)}`
    return `$${price.toFixed(2)}`
  }

  const formatVolume = (volume: number | null | undefined): string => {
    if (volume === null || volume === undefined || volume === 0 || isNaN(volume)) return '-'
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(2)}M`
    if (volume >= 1000) return `$${(volume / 1000).toFixed(2)}K`
    return `$${volume.toFixed(0)}`
  }

  if (loading || !tokenData) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-main">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-border-subtle border-t-accent-primary" role="status" aria-label="Loading">
            <span className="sr-only">Loading token data...</span>
          </div>
          <p className="mt-4 text-sm text-text-muted">Loading token data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-bg-main text-text-primary overflow-hidden">
      {/* Premium Header Bar */}
      <div className="border-b border-border-medium bg-bg-surface/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left: Token Info */}
            <div className="flex items-center gap-4">
              <Link href="/markets">
                <Button variant="ghost" size="sm" className="mr-2">
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Markets
                </Button>
              </Link>
              
              {tokenData.iconUrl ? (
                <img
                  src={tokenData.iconUrl}
                  alt={tokenData.symbol}
                  className="h-10 w-10 rounded-full border-2 border-border-subtle"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src = `https://via.placeholder.com/40?text=${tokenData.symbol[0]}`
                  }}
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border-subtle bg-bg-surfaceSoft">
                  <span className="text-lg font-bold text-text-secondary">{tokenData.symbol[0]}</span>
                </div>
              )}
              
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-text-primary">
                    {tokenData.tradingSymbol || `${tokenData.symbol}/USDT`}
                  </h1>
                  <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold uppercase text-text-secondary bg-bg-surfaceSoft border border-border-subtle">
                    {tokenData.chainName}
                  </span>
                </div>
                <p className="text-sm text-text-muted">{tokenData.name}</p>
              </div>
            </div>

            {/* Center: Price & Stats */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 w-full sm:w-auto">
              <div className="text-center sm:text-left">
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <div className="text-xl sm:text-2xl font-extrabold text-text-primary">
                    {formatPrice(tokenData.priceUsd)}
                  </div>
                  {/* Real-time indicator */}
                  {!isStale && !candlesLoading && (
                    <div className="relative" aria-label="Real-time data connected">
                      <div className="h-2 w-2 rounded-full bg-success animate-pulse"></div>
                      <div className="absolute inset-0 h-2 w-2 rounded-full bg-success opacity-75 animate-ping"></div>
                    </div>
                  )}
                </div>
                {tokenData.change24hPct !== null && (
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold ${
                      tokenData.change24hPct >= 0 ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {tokenData.change24hPct >= 0 ? (
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {tokenData.change24hPct >= 0 ? '+' : ''}
                    {tokenData.change24hPct.toFixed(2)}%
                  </div>
                )}
              </div>

              <div className="flex gap-4 sm:gap-6 text-xs sm:text-sm flex-wrap">
                <div>
                  <div className="text-text-muted">24h High</div>
                  <div className="font-semibold text-text-primary">{formatPrice(tokenData.high24h)}</div>
                </div>
                <div>
                  <div className="text-text-muted">24h Low</div>
                  <div className="font-semibold text-text-primary">{formatPrice(tokenData.low24h)}</div>
                </div>
                <div>
                  <div className="text-text-muted">24h Volume</div>
                  <div className="font-semibold text-text-primary">{formatVolume(tokenData.volume24hUsd)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banners */}
      {klinesError && (
        <div className="px-4 py-2">
          <ErrorBanner
            error={klinesError}
            onRetry={refetchKlines}
            message="Failed to load chart data. Showing cached data."
          />
        </div>
      )}

      {/* Main Trading Interface - Binance Style */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left: Chart (70% width on desktop, 100% on mobile) */}
        <div className="flex flex-1 flex-col border-b lg:border-b-0 lg:border-r border-border-medium bg-bg-main min-h-0">
          {/* Chart Panel - Advanced with Indicators */}
          <div className="flex-1 overflow-hidden min-h-[400px] lg:min-h-0">
            <TokenChartPanel
              candles={candles as CandleType[]}
              timeframe={timeframe}
              onTimeframeChange={(tf) => {
                setTimeframe(tf)
              }}
              isLoading={candlesLoading && candles.length === 0}
              symbol={normalizedSymbol}
            />
          </div>
        </div>

        {/* Right: Trading Panel (30% width on desktop, 100% on mobile) */}
        <div className="flex w-full lg:w-[420px] flex-col border-t lg:border-t-0 lg:border-l border-border-medium bg-bg-surface overflow-y-auto max-h-[50vh] lg:max-h-none">
          {/* Trade Panel */}
          <div className="border-b border-border-medium">
            <TradePanel
              symbol={tokenData.tradingSymbol || `${tokenData.symbol}/USDT`}
              lastPrice={tokenData.priceUsd}
              quoteSymbol="USDT"
            />
          </div>

          {/* Orderbook */}
          <div className="border-b border-border-medium">
            <div className="p-4">
              <h3 className="mb-3 text-sm font-bold text-text-primary">Order Book</h3>
              <OrderBook
                symbol={normalizedSymbol}
                quoteSymbol="USDT"
                maxLevels={20}
                onPriceClick={(price) => {
                  // Could set price in trade form here
                  console.log('Price clicked:', price)
                }}
              />
            </div>
          </div>

          {/* Recent Trades */}
          <div className="flex-1">
            <div className="p-4">
              <h3 className="mb-3 text-sm font-bold text-text-primary">Recent Trades</h3>
              <RecentTrades symbol={normalizedSymbol} limit={50} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

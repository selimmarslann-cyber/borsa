'use client'

// TradingView-style candlestick chart using lightweight-charts
// Binance-inspired chart with OHLC/Kline data integration
// Uses useKlines hook with 3-tier system: CoinGecko (fast) → Binance/Bybit → tick-based

import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, IChartApi, ISeriesApi } from 'lightweight-charts'
import { useKlines } from '@/hooks/useKlines'
import type { KlineInterval } from '@/types/klines'

interface MarketChartProps {
  marketId: string  // Market ID (e.g., "ethereum:0x123...:USDT")
  interval?: KlineInterval
  height?: number
  showIntervalSelector?: boolean
}

export function MarketChart({
  marketId,
  interval: initialInterval = '1m',
  height = 400,
  showIntervalSelector = true,
}: MarketChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const [selectedInterval, setSelectedInterval] = useState<KlineInterval>(initialInterval)
  
  // Use useKlines hook for data fetching (3-tier: CoinGecko → Binance/Bybit → tick-based)
  const { klines, isLoading, isError, error: klinesError } = useKlines({
    marketId,
    interval: selectedInterval,
    limit: 500,
    enabled: !!marketId,
  })

  useEffect(() => {
    if (!chartContainerRef.current) return

    // Create chart with Binance-style dark theme
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: '#050814' }, // bg-surface
        textColor: '#9CA3AF', // text-muted
      },
      grid: {
        vertLines: { color: '#1F2937', style: 0 }, // border-subtle, very subtle
        horzLines: { color: '#1F2937', style: 0 }, // border-subtle, very subtle
      },
      crosshair: {
        mode: 0, // Normal crosshair
        vertLine: {
          color: '#1F2937',
          width: 1,
        },
        horzLine: {
          color: '#1F2937',
          width: 1,
        },
      },
      rightPriceScale: {
        borderColor: '#1F2937',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      timeScale: {
        borderColor: '#1F2937',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 12,
        barSpacing: 6,
      },
    })

    // Create candlestick series with Binance-style colors
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#22C55E', // accent-primary (green)
      downColor: '#EF4444', // danger (red)
      borderVisible: false,
      wickUpColor: '#22C55E',
      wickDownColor: '#EF4444',
      priceFormat: {
        type: 'price',
        precision: 8,
        minMove: 0.00000001,
      },
    })

    chartRef.current = chart
    seriesRef.current = candlestickSeries

    // Auto-resize chart
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (chartRef.current) {
        chartRef.current.remove()
      }
    }
  }, [height])

  // Update chart when klines data changes
  useEffect(() => {
    if (!seriesRef.current || !chartRef.current) return

    if (klines.length === 0) {
      return
    }

    // Convert klines to chart format
    // lightweight-charts expects time in seconds (Unix timestamp)
    const chartData = klines.map((k) => ({
      time: Math.floor(k.openTime / 1000) as any,
      open: k.open,
      high: k.high,
      low: k.low,
      close: k.close,
    }))

    // Update chart data
    seriesRef.current.setData(chartData)
    chartRef.current.timeScale().fitContent()
  }, [klines, selectedInterval])

  // Interval selector toolbar (Binance-style)
  const intervals: KlineInterval[] = ['1m', '5m', '15m', '1h', '4h', '1d']

  return (
    <div className="w-full bg-bg-surface rounded-lg overflow-hidden border border-border-subtle">
      {/* Interval Selector Toolbar - Binance style */}
      {showIntervalSelector && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-border-subtle bg-bg-surfaceSoft/50">
          <div className="flex items-center gap-1">
            {intervals.map((ivl) => (
              <button
                key={ivl}
                onClick={() => setSelectedInterval(ivl)}
                className={`
                  px-3 py-1 text-xs font-medium rounded transition-all duration-150
                  ${
                    selectedInterval === ivl
                      ? 'bg-accent-soft text-accent-primary border border-accent-primary/30'
                      : 'bg-transparent text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft border border-transparent'
                  }
                `}
              >
                {ivl}
              </button>
            ))}
          </div>
          <div className="text-xs text-text-muted">
            {isLoading && 'Loading...'}
            {isError && !isLoading && (
              <span className="text-danger">
                {klinesError?.message || 'Failed to load chart data'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div className="relative">
        {isLoading && !isError && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-surface/80 z-10">
            <div className="text-text-muted text-sm">Loading chart data...</div>
          </div>
        )}
        {isError && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-surface/80 z-10">
            <div className="text-center text-text-muted text-sm">
              <div className="text-danger mb-1">
                {klinesError?.message || 'Failed to load chart data'}
              </div>
              <div className="text-xs">No data available</div>
            </div>
          </div>
        )}
        {!isLoading && !isError && klines.length === 0 && marketId && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-surface/80 z-10">
            <div className="text-center text-text-muted text-sm">
              <div className="text-xs">No chart data available for this market</div>
              <div className="text-xs mt-1 opacity-75">Try selecting a different market or interval</div>
            </div>
          </div>
        )}
        <div ref={chartContainerRef} style={{ width: '100%', height }} />
      </div>
    </div>
  )
}


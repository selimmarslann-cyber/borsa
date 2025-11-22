'use client'

// Token Chart Component
// DEPRECATED: Use MarketChart component with useKlines hook instead
// This component uses dummy data and should be replaced

import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, IChartApi, ISeriesApi } from 'lightweight-charts'
import type { Kline } from '@/types/market'

interface TokenChartProps {
  symbol: string
  interval?: string
  height?: number
}

export function TokenChart({ symbol, interval = '1h', height = 400 }: TokenChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // DEPRECATED: Generate dummy kline data (30 candles)
  // TODO: Replace with useKlines hook and MarketChart component
  const generateDummyKlines = (): Kline[] => {
    const klines: Kline[] = []
    const basePrice = 3500
    const now = Math.floor(Date.now() / 1000)
    const intervalSeconds = interval === '1m' ? 60 : interval === '5m' ? 300 : interval === '15m' ? 900 : interval === '1h' ? 3600 : 14400

    for (let i = 29; i >= 0; i--) {
      const time = now - (i * intervalSeconds)
      const priceChange = (Math.random() - 0.5) * 100
      const open = basePrice + priceChange
      const close = open + (Math.random() - 0.5) * 50
      const high = Math.max(open, close) + Math.random() * 30
      const low = Math.min(open, close) - Math.random() * 30

      klines.push({
        t: time,
        o: open,
        h: high,
        l: low,
        c: close,
        v: Math.random() * 1000,
        q: close * (Math.random() * 1000),
      })
    }

    return klines
  }

  useEffect(() => {
    if (!chartContainerRef.current) return

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: '#050814' },
        textColor: '#9CA3AF',
      },
      grid: {
        vertLines: { color: '#1F2937' },
        horzLines: { color: '#1F2937' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#1F2937',
      },
      timeScale: {
        borderColor: '#1F2937',
        timeVisible: true,
        secondsVisible: false,
      },
    })

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#22C55E',
      downColor: '#EF4444',
      borderVisible: false,
      wickUpColor: '#22C55E',
      wickDownColor: '#EF4444',
    })

    chartRef.current = chart
    seriesRef.current = candlestickSeries

    // Load data
    try {
      const klines = generateDummyKlines()
      const chartData = klines.map((k) => ({
        time: k.t,
        open: k.o,
        high: k.h,
        low: k.l,
        close: k.c,
      }))

      candlestickSeries.setData(chartData)
      setLoading(false)
    } catch (err) {
      console.error('Error loading chart data:', err)
      setError('Failed to load chart')
      setLoading(false)
    }

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [height, interval, symbol])

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-text-muted">
        {error}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-text-muted">
        Loading chart...
      </div>
    )
  }

  return (
    <div className="w-full h-full">
      <div ref={chartContainerRef} className="w-full" style={{ height: `${height}px` }} />
    </div>
  )
}


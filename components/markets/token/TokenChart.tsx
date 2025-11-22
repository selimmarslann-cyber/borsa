'use client'

// Token Chart Component (Simplified)
// Professional candlestick chart for token detail page

import { useEffect, useRef } from 'react'
import { createChart, IChartApi, ISeriesApi, ColorType } from 'lightweight-charts'

export type Candle = {
  t: number // unix timestamp (seconds)
  o: number // open
  h: number // high
  l: number // low
  c: number // close
  v: number // volume
}

interface TokenChartProps {
  candles: Candle[]
  height?: number
}

export function TokenChart({ candles, height = 500 }: TokenChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const isInitializedRef = useRef(false)

  useEffect(() => {
    if (!chartContainerRef.current || isInitializedRef.current) return

    // Create chart with premium Binance-style settings
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height || chartContainerRef.current.clientHeight || 600,
      layout: {
        background: { type: ColorType.Solid, color: '#0A0E27' },
        textColor: '#8B93A7',
        fontSize: 12,
      },
      grid: {
        vertLines: { 
          color: '#1A1F35',
          style: 1, // Solid lines
        },
        horzLines: { 
          color: '#1A1F35',
          style: 1, // Solid lines
        },
      },
      crosshair: {
        mode: 1, // Normal crosshair
        vertLine: {
          color: '#00D9FF',
          width: 1,
          style: 2, // Dashed
        },
        horzLine: {
          color: '#00D9FF',
          width: 1,
          style: 2, // Dashed
        },
      },
      rightPriceScale: {
        borderColor: '#252A3F',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      leftPriceScale: {
        visible: false,
      },
      timeScale: {
        borderColor: '#252A3F',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 12,
        barSpacing: 3,
      },
    })

    chartRef.current = chart

    // Add candlestick series with premium styling
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00E676',
      downColor: '#FF5252',
      borderUpColor: '#00E676',
      borderDownColor: '#FF5252',
      wickUpColor: '#00E676',
      wickDownColor: '#FF5252',
      priceFormat: {
        type: 'price',
        precision: 8,
        minMove: 0.00000001,
      },
    })

    seriesRef.current = candlestickSeries

    // Convert candles to chart format
    const chartData = candles.map((candle) => ({
      time: candle.t as any,
      open: candle.o,
      high: candle.h,
      low: candle.l,
      close: candle.c,
    }))

    // Set initial data if candles exist
    if (chartData.length > 0) {
      candlestickSeries.setData(chartData)
    }

    // Handle resize with ResizeObserver for better performance
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (chartRef.current && entry.target === chartContainerRef.current) {
          const { width, height: containerHeight } = entry.contentRect
          chartRef.current.applyOptions({
            width,
            height: containerHeight || height || 600,
          })
        }
      }
    })

    if (chartContainerRef.current) {
      resizeObserver.observe(chartContainerRef.current)
    }

    isInitializedRef.current = true

    return () => {
      resizeObserver.disconnect()
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
        seriesRef.current = null
        isInitializedRef.current = false
      }
    }
  }, [height]) // Only recreate on height change

  // Update chart data when candles change (real-time updates)
  useEffect(() => {
    if (!seriesRef.current || !chartRef.current) {
      // If chart not initialized yet, wait
      return
    }
    
    if (candles.length === 0) {
      // Don't clear data, just wait for candles
      return
    }

    const chartData = candles.map((candle) => ({
      time: candle.t as any,
      open: candle.o,
      high: candle.h,
      low: candle.l,
      close: candle.c,
    }))

    // Update chart data efficiently - only if we have data
    if (chartData.length > 0) {
      seriesRef.current.setData(chartData)
      
      // Auto-fit content if chart exists
      try {
        chartRef.current.timeScale().fitContent()
      } catch (err) {
        // Ignore fitContent errors
      }
    }
  }, [candles])

  return <div ref={chartContainerRef} className="h-full w-full min-h-[600px]" />
}


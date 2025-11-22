'use client'

// Futures PnL Chart Component
// Shows unrealized PnL over time for open positions

import { useEffect, useRef } from 'react'
import { createChart, IChartApi, ISeriesApi, ColorType } from 'lightweight-charts'
import type { UserPosition } from '@/types/perps'

interface FuturesPnLChartProps {
  position: UserPosition
  height?: number
}

export function FuturesPnLChart({ position, height = 200 }: FuturesPnLChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)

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
      rightPriceScale: {
        borderColor: '#1F2937',
      },
      timeScale: {
        borderColor: '#1F2937',
        visible: false,
      },
    })

    // Create area series for PnL
    const areaSeries = chart.addAreaSeries({
      lineColor: position.unrealizedPnL >= 0 ? '#22C55E' : '#EF4444',
      topColor: position.unrealizedPnL >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
      bottomColor: position.unrealizedPnL >= 0 ? 'rgba(34, 197, 94, 0)' : 'rgba(239, 68, 68, 0)',
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    })

    chartRef.current = chart
    seriesRef.current = areaSeries

    // Add PnL data (example - in production, fetch historical PnL)
    const now = Math.floor(Date.now() / 1000)
    const data = [
      { time: now - 3600, value: 0 }, // 1 hour ago
      { time: now - 1800, value: position.unrealizedPnL * 0.3 }, // 30 min ago
      { time: now - 600, value: position.unrealizedPnL * 0.6 }, // 10 min ago
      { time: now, value: position.unrealizedPnL }, // Now
    ]

    areaSeries.setData(data)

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
  }, [position, height])

  return (
    <div className="w-full">
      <div ref={chartContainerRef} className="w-full" style={{ height: `${height}px` }} />
    </div>
  )
}


// Sparkline Component
// Mini chart showing 7-day price trend for each market
// Uses SVG for lightweight rendering

'use client'

import { useMemo } from 'react'
import { useKlines } from '@/hooks/useKlines'
import type { KlineInterval } from '@/types/klines'

interface SparklineProps {
  symbol: string | null
  height?: number
  width?: number
  positiveColor?: string
  negativeColor?: string
}

/**
 * Sparkline Component
 * 
 * Displays a mini price chart (7-day trend) for a market
 * Matches Binance/OKX pattern of showing mini charts in market tables
 * 
 * Features:
 * - Fetches last 7 days of 1h candles
 * - Normalizes data to fit sparkline dimensions
 * - Color-coded by price direction (green/red)
 * - Smooth SVG path rendering
 * - Fallback placeholder if no data
 */
export function Sparkline({
  symbol,
  height = 24,
  width = 80,
  positiveColor = '#22C55E', // success color
  negativeColor = '#EF4444',  // danger color
}: SparklineProps) {
  // Fetch 7 days of 1h candles (168 candles = 7 days * 24 hours)
  const { klines } = useKlines({
    symbol: symbol ? symbol.replace('/', '') : null,
    interval: '1h',
    limit: 168, // 7 days
    enabled: !!symbol,
  })

  // Generate sparkline path from klines
  const sparklineData = useMemo(() => {
    if (klines.length === 0) {
      return null
    }

    // Extract close prices
    const prices = klines.map((k) => k.close)

    // Calculate price range
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice || 1 // Avoid division by zero

    // Normalize prices to 0-1 range
    const normalized = prices.map((price) => (price - minPrice) / priceRange)

    // Generate SVG path points
    const points = normalized.map((value, index) => {
      const x = (index / (normalized.length - 1 || 1)) * width
      const y = height - value * height
      return `${x},${y}`
    })

    // Create smooth path using quadratic curves
    if (points.length < 2) {
      return null
    }

    let path = `M ${points[0]}`
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i].split(',').map(Number)
      const [prevX, prevY] = points[i - 1].split(',').map(Number)
      const midX = (prevX + x) / 2
      path += ` Q ${prevX},${prevY} ${midX},${(prevY + y) / 2}`
      path += ` T ${x},${y}`
    }

    // Determine color based on price direction
    const firstPrice = prices[0]
    const lastPrice = prices[prices.length - 1]
    const isPositive = lastPrice >= firstPrice

    return {
      path,
      color: isPositive ? positiveColor : negativeColor,
      firstPrice,
      lastPrice,
    }
  }, [klines, height, width, positiveColor, negativeColor])

  // Placeholder if no data
  if (!sparklineData) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ width, height }}
        aria-label="No sparkline data"
      >
        <svg width={width} height={height} className="opacity-30">
          <line
            x1="0"
            y1={height / 2}
            x2={width}
            y2={height / 2}
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-center"
      style={{ width, height }}
      aria-label={`7-day price trend: ${sparklineData.firstPrice.toFixed(2)} → ${sparklineData.lastPrice.toFixed(2)}`}
    >
      <svg width={width} height={height} className="overflow-visible">
        {/* Area fill (subtle gradient) */}
        <defs>
          <linearGradient id={`gradient-${symbol}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={sparklineData.color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={sparklineData.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${sparklineData.path} L ${width},${height} L 0,${height} Z`}
          fill={`url(#gradient-${symbol})`}
        />
        {/* Line */}
        <path
          d={sparklineData.path}
          fill="none"
          stroke={sparklineData.color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}


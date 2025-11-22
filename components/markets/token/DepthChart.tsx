// DepthChart Component
// Lightweight depth chart showing orderbook depth
// Matches Binance/OKX depth visualization

'use client'

import { useOrderbook } from '@/hooks/useOrderbook'
import { useMemo } from 'react'

interface DepthChartProps {
  symbol: string | null
  height?: number
  width?: number
}

/**
 * DepthChart Component
 * 
 * Displays orderbook depth visualization:
 * - x-axis: price
 * - y-axis: cumulative size
 * - Two areas: bids (green) and asks (red)
 * 
 * Binance Pattern: Area chart showing market depth on both sides
 */
export function DepthChart({
  symbol,
  height = 200,
  width = 400,
}: DepthChartProps) {
  const { bids, asks, lastPrice } = useOrderbook({
    symbol,
    limit: 50,
    enabled: !!symbol,
  })

  // Prepare chart data
  const chartData = useMemo(() => {
    if (bids.length === 0 || asks.length === 0) {
      return null
    }

    // Combine bids and asks, sorted by price
    const allLevels = [
      ...bids.map((b) => ({ ...b, side: 'bid' as const })),
      ...asks.map((a) => ({ ...a, side: 'ask' as const })),
    ].sort((a, b) => a.price - b.price)

    // Find price range
    const minPrice = Math.min(...allLevels.map((l) => l.price))
    const maxPrice = Math.max(...allLevels.map((l) => l.price))
    const priceRange = maxPrice - minPrice || 1

    // Find max depth
    const maxDepth = Math.max(
      ...bids.map((b) => b.total),
      ...asks.map((a) => a.total),
      1
    )

    // Generate SVG path for bids (area under curve)
    const bidPoints: string[] = []
    const askPoints: string[] = []

    // Bids path (from left to center)
    bidPoints.push(`M 0 ${height}`)
    bids.forEach((bid) => {
      const x = ((bid.price - minPrice) / priceRange) * width
      const y = height - (bid.total / maxDepth) * height
      bidPoints.push(`L ${x} ${y}`)
    })
    bidPoints.push(`L ${((lastPrice - minPrice) / priceRange) * width} ${height}`)
    bidPoints.push('Z')

    // Asks path (from center to right)
    askPoints.push(`M ${((lastPrice - minPrice) / priceRange) * width} ${height}`)
    asks.forEach((ask) => {
      const x = ((ask.price - minPrice) / priceRange) * width
      const y = height - (ask.total / maxDepth) * height
      askPoints.push(`L ${x} ${y}`)
    })
    askPoints.push(`L ${width} ${height}`)
    askPoints.push('Z')

    return {
      bidPath: bidPoints.join(' '),
      askPath: askPoints.join(' '),
      minPrice,
      maxPrice,
      lastPrice,
    }
  }, [bids, asks, lastPrice, height, width])

  if (!chartData) {
    return (
      <div
        className="flex items-center justify-center bg-bg-surfaceSoft/30 rounded"
        style={{ height, width }}
      >
        <div className="text-sm text-text-muted">No depth data</div>
      </div>
    )
  }

  return (
    <div className="relative" style={{ height, width }}>
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id="bidGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="askGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Bids area (green) */}
        <path
          d={chartData.bidPath}
          fill="url(#bidGradient)"
          stroke="#22C55E"
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* Asks area (red) */}
        <path
          d={chartData.askPath}
          fill="url(#askGradient)"
          stroke="#EF4444"
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* Last price line */}
        <line
          x1={((chartData.lastPrice - chartData.minPrice) / (chartData.maxPrice - chartData.minPrice)) * width}
          y1={0}
          x2={((chartData.lastPrice - chartData.minPrice) / (chartData.maxPrice - chartData.minPrice)) * width}
          y2={height}
          stroke="#8B93A7"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.5"
        />
      </svg>

      {/* Price labels */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 text-[10px] text-text-muted">
        <span>{chartData.minPrice.toFixed(2)}</span>
        <span className="font-medium text-text-primary">
          {chartData.lastPrice.toFixed(2)}
        </span>
        <span>{chartData.maxPrice.toFixed(2)}</span>
      </div>
    </div>
  )
}


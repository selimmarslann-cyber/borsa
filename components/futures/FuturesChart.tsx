'use client'

// Futures Chart Component
// Chart for perp markets (placeholder - would integrate with charting library)

import { useEffect, useRef } from 'react'
import type { ChainId } from '@/types/chain'

interface FuturesChartProps {
  chain: ChainId
  symbol: string
}

export function FuturesChart({ chain, symbol }: FuturesChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // In production, integrate with TradingView or lightweight-charts
    // For now, placeholder
  }, [chain, symbol])

  return (
    <div ref={chartRef} className="h-full w-full">
      <div className="flex h-full items-center justify-center text-text-muted">
        Chart for {symbol} on {chain}
        <br />
        <span className="text-xs">(Chart integration pending)</span>
      </div>
    </div>
  )
}


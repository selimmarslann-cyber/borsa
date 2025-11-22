'use client'

// Liquidation Bar Component
// Shows liquidation price position relative to current price

import type { UserPosition } from '@/types/perps'

interface LiquidationBarProps {
  position: UserPosition
}

export function LiquidationBar({ position }: LiquidationBarProps) {
  // Calculate liquidation distance percentage
  const currentPrice = position.markPrice
  const liqPrice = position.liquidationPrice
  const entryPrice = position.entryPrice

  // Distance to liquidation as percentage
  let distanceToLiquidation = 0
  if (position.side === 'long') {
    distanceToLiquidation = ((currentPrice - liqPrice) / entryPrice) * 100
  } else {
    distanceToLiquidation = ((liqPrice - currentPrice) / entryPrice) * 100
  }

  // Warning levels
  const isWarning = distanceToLiquidation < 10
  const isCritical = distanceToLiquidation < 5

  const getBarColor = () => {
    if (isCritical) return 'bg-danger'
    if (isWarning) return 'bg-orange-500'
    return 'bg-accent-primary'
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-muted">Distance to Liquidation</span>
        <span className={`font-medium ${isCritical ? 'text-danger' : isWarning ? 'text-orange-500' : 'text-accent-primary'}`}>
          {distanceToLiquidation.toFixed(2)}%
        </span>
      </div>
      
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-bg-surfaceSoft">
        {/* Liquidation zone */}
        <div className="absolute left-0 top-0 h-full w-1/4 bg-danger/30"></div>
        
        {/* Current position */}
        <div
          className={`h-full ${getBarColor()}`}
          style={{ width: `${Math.max(distanceToLiquidation, 0)}%` }}
        ></div>
        
        {/* Entry marker */}
        {entryPrice !== currentPrice && (
          <div
            className="absolute top-0 h-full w-0.5 bg-text-muted"
            style={{
              left: `${Math.max(100 - ((currentPrice - entryPrice) / entryPrice) * 100, 0)}%`,
            }}
            title={`Entry: ${entryPrice.toFixed(2)}`}
          ></div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-text-muted">
        <span>Liquidation: {liqPrice.toFixed(2)}</span>
        <span>Current: {currentPrice.toFixed(2)}</span>
        {entryPrice !== currentPrice && <span>Entry: {entryPrice.toFixed(2)}</span>}
      </div>
    </div>
  )
}


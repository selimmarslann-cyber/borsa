'use client'

// Position Calculator Component
// Calculate PnL, liquidation price, position size, etc.

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface PositionCalculatorProps {
  currentPrice: number
  leverage?: number
}

export function PositionCalculator({ currentPrice, leverage = 1 }: PositionCalculatorProps) {
  const [entryPrice, setEntryPrice] = useState<string>('')
  const [exitPrice, setExitPrice] = useState<string>('')
  const [positionSize, setPositionSize] = useState<string>('')
  const [margin, setMargin] = useState<string>('')
  const [selectedLeverage, setSelectedLeverage] = useState(leverage)

  const calculatePnL = () => {
    if (!entryPrice || !exitPrice || !positionSize) return null

    const entry = parseFloat(entryPrice)
    const exit = parseFloat(exitPrice)
    const size = parseFloat(positionSize)

    if (entry <= 0 || exit <= 0 || size <= 0) return null

    const pnl = (exit - entry) * size
    const pnlPercent = ((exit - entry) / entry) * 100

    return { pnl, pnlPercent }
  }

  const calculateLiquidationPrice = () => {
    if (!entryPrice || !margin || selectedLeverage <= 1) return null

    const entry = parseFloat(entryPrice)
    const marginAmount = parseFloat(margin)

    if (entry <= 0 || marginAmount <= 0) return null

    // Simplified liquidation calculation
    // For long: liquidation = entry * (1 - 1/leverage)
    // For short: liquidation = entry * (1 + 1/leverage)
    const longLiquidation = entry * (1 - 1 / selectedLeverage)
    const shortLiquidation = entry * (1 + 1 / selectedLeverage)

    return { longLiquidation, shortLiquidation }
  }

  const calculatePositionSize = () => {
    if (!margin || !entryPrice) return null

    const marginAmount = parseFloat(margin)
    const entry = parseFloat(entryPrice)

    if (marginAmount <= 0 || entry <= 0) return null

    const size = (marginAmount * selectedLeverage) / entry

    return size
  }

  const pnl = calculatePnL()
  const liquidation = calculateLiquidationPrice()
  const calculatedSize = calculatePositionSize()

  return (
    <Card variant="surface" className="p-4">
      <h3 className="mb-4 text-sm font-bold text-text-primary">Position Calculator</h3>
      
      <div className="space-y-3">
        {/* Leverage Selector */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-muted">Leverage</label>
          <div className="flex flex-wrap gap-1 rounded-lg bg-bg-surfaceSoft/50 p-1">
            {[1, 2, 3, 5, 10, 20, 50, 100].map((lev) => (
              <button
                key={lev}
                onClick={() => setSelectedLeverage(lev)}
                className={`flex-1 min-w-[44px] rounded px-2 py-1.5 text-xs font-bold transition-all min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
                  selectedLeverage === lev
                    ? 'bg-accent-primary text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label={`Set leverage to ${lev}x`}
              >
                {lev}x
              </button>
            ))}
          </div>
        </div>

        {/* Entry Price */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-muted">Entry Price (USDT)</label>
          <input
            type="number"
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            placeholder={currentPrice.toFixed(8)}
            step="any"
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            aria-label="Entry price input"
          />
        </div>

        {/* Exit Price */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-muted">Exit Price (USDT)</label>
          <input
            type="number"
            value={exitPrice}
            onChange={(e) => setExitPrice(e.target.value)}
            placeholder={currentPrice.toFixed(8)}
            step="any"
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            aria-label="Exit price input"
          />
        </div>

        {/* Position Size */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-muted">Position Size</label>
          <input
            type="number"
            value={positionSize}
            onChange={(e) => setPositionSize(e.target.value)}
            placeholder="0.0"
            step="any"
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            aria-label="Position size input"
          />
        </div>

        {/* Margin */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-muted">Margin (USDT)</label>
          <input
            type="number"
            value={margin}
            onChange={(e) => setMargin(e.target.value)}
            placeholder="0.0"
            step="any"
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            aria-label="Margin input"
          />
        </div>

        {/* Results */}
        <div className="space-y-2 rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-3">
          {/* PnL */}
          {pnl && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">P&L</span>
              <span className={`text-sm font-bold ${pnl.pnl >= 0 ? 'text-success' : 'text-danger'}`}>
                {pnl.pnl >= 0 ? '+' : ''}${pnl.pnl.toFixed(2)} ({pnl.pnlPercent >= 0 ? '+' : ''}{pnl.pnlPercent.toFixed(2)}%)
              </span>
            </div>
          )}

          {/* Liquidation Prices */}
          {liquidation && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-muted">Long Liquidation</span>
                <span className="text-sm font-bold text-danger">
                  ${liquidation.longLiquidation.toFixed(8)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-muted">Short Liquidation</span>
                <span className="text-sm font-bold text-danger">
                  ${liquidation.shortLiquidation.toFixed(8)}
                </span>
              </div>
            </>
          )}

          {/* Calculated Position Size */}
          {calculatedSize && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">Position Size</span>
              <span className="text-sm font-bold text-text-primary">
                {calculatedSize.toFixed(8)}
              </span>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setEntryPrice(currentPrice.toFixed(8))
              setExitPrice(currentPrice.toFixed(8))
            }}
            className="flex-1"
          >
            Reset
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              if (entryPrice && exitPrice) {
                const entry = parseFloat(entryPrice)
                const exit = parseFloat(exitPrice)
                // Calculate break-even
                setExitPrice(entry.toFixed(8))
              }
            }}
            className="flex-1"
          >
            Break-Even
          </Button>
        </div>
      </div>
    </Card>
  )
}


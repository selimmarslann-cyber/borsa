// TradePanel Component
// Professional trade form with Limit/Market tabs
// Matches Binance/OKX UX patterns

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface TradePanelProps {
  symbol: string
  lastPrice: number | null
  quoteSymbol?: string
  onOrderSubmit?: (order: {
    type: 'limit' | 'market'
    side: 'buy' | 'sell'
    price?: number
    amount: number
  }) => void
}

/**
 * TradePanel Component
 * 
 * Professional trade form with:
 * - Limit/Market tabs
 * - Price input (for limit orders)
 * - Amount input
 * - Total calculation
 * - Buy/Sell buttons
 * 
 * Binance Pattern: Clean two-tab form with auto-calculated totals
 */
export function TradePanel({
  symbol,
  lastPrice,
  quoteSymbol = 'USDT',
  onOrderSubmit,
}: TradePanelProps) {
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit')
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [price, setPrice] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Set default price when lastPrice changes
  useEffect(() => {
    if (orderType === 'limit' && !price && lastPrice) {
      setPrice(lastPrice.toFixed(8))
    }
  }, [lastPrice, orderType, price])

  // Calculate total
  const priceNum = parseFloat(price) || 0
  const amountNum = parseFloat(amount) || 0
  const total = priceNum * amountNum

  // Handle form submission
  const handleSubmit = async (submitSide: 'buy' | 'sell') => {
    setError(null)

    // Validation
    if (orderType === 'limit' && (!price || priceNum <= 0)) {
      setError('Please enter a valid price')
      return
    }

    if (!amount || amountNum <= 0) {
      setError('Please enter a valid amount')
      return
    }

    // Call submit handler
    if (onOrderSubmit) {
      onOrderSubmit({
        type: orderType,
        side: submitSide,
        price: orderType === 'limit' ? priceNum : undefined,
        amount: amountNum,
      })
    } else {
      // Default: Show success toast (demo mode)
      console.log('Order submitted (demo mode):', {
        type: orderType,
        side: submitSide,
        price: orderType === 'limit' ? priceNum : 'market',
        amount: amountNum,
        total,
      })

      // Show success message
      alert(`Order placed (demo mode)\n${submitSide.toUpperCase()} ${amountNum} ${symbol.split('/')[0]} at ${orderType === 'limit' ? `$${priceNum}` : 'market price'}`)
    }

    // Reset form
    setAmount('')
    if (orderType === 'limit' && lastPrice) {
      setPrice(lastPrice.toFixed(8))
    }
  }

  // Quick amount buttons (25%, 50%, 75%, 100%)
  const handlePercentClick = (percent: number) => {
    // In production, calculate from available balance
    // For demo, use a placeholder calculation
    if (lastPrice && orderType === 'limit') {
      const balance = 1000 // Demo balance in USDT
      const calculatedAmount = (balance * percent) / 100 / priceNum
      setAmount(calculatedAmount.toFixed(8))
    } else if (lastPrice && orderType === 'market') {
      const balance = 1000 // Demo balance
      const calculatedAmount = (balance * percent) / 100 / lastPrice
      setAmount(calculatedAmount.toFixed(8))
    }
  }

  return (
    <div className="bg-bg-surface">
      {/* Order Type Tabs */}
      <div className="flex border-b border-border-medium">
        <button
          onClick={() => setOrderType('limit')}
          className={`flex-1 px-4 py-3 text-sm font-bold transition-colors ${
            orderType === 'limit'
              ? 'text-accent-primary border-b-2 border-accent-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Limit
        </button>
        <button
          onClick={() => setOrderType('market')}
          className={`flex-1 px-4 py-3 text-sm font-bold transition-colors ${
            orderType === 'market'
              ? 'text-accent-primary border-b-2 border-accent-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Market
        </button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(side); }} className="p-4 space-y-4">
        {/* Price Input (Limit orders only) */}
        {orderType === 'limit' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-muted">
              Price
            </label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              step="0.00000001"
              className="w-full"
            />
            {lastPrice && (
              <div className="text-[10px] text-text-muted">
                Last: <span className="text-text-primary font-medium">
                  ${lastPrice.toFixed(8)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Amount Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-text-muted">
              Amount
            </label>
            <div className="flex gap-1">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePercentClick(pct)}
                  className="px-2 py-0.5 text-[10px] font-medium text-text-muted hover:text-accent-primary transition-colors"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.00000001"
            className="w-full"
          />
        </div>

        {/* Total Display */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-text-muted">
            Total
          </label>
          <div className="px-3 py-2.5 bg-bg-surfaceSoft rounded border border-border-subtle text-sm font-medium text-text-primary">
            {total > 0 ? `$${total.toFixed(2)}` : '-'}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-xs text-danger font-medium">{error}</div>
        )}

        {/* Buy/Sell Buttons */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="primary"
            className={`flex-1 font-bold py-3 transition-all ${
              side === 'buy'
                ? 'bg-success hover:bg-success/90 text-white'
                : 'bg-bg-surfaceSoft hover:bg-bg-surface text-text-muted border border-border-subtle'
            }`}
            onClick={() => {
              setSide('buy')
              handleSubmit('buy')
            }}
          >
            Buy {symbol.split('/')[0]}
          </Button>
          <Button
            type="button"
            variant="primary"
            className={`flex-1 font-bold py-3 transition-all ${
              side === 'sell'
                ? 'bg-danger hover:bg-danger/90 text-white'
                : 'bg-bg-surfaceSoft hover:bg-bg-surface text-text-muted border border-border-subtle'
            }`}
            onClick={() => {
              setSide('sell')
              handleSubmit('sell')
            }}
          >
            Sell {symbol.split('/')[0]}
          </Button>
        </div>
      </form>
    </div>
  )
}


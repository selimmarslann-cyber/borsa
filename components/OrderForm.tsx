'use client'

// Order form component (Limit/Market orders)
// Performance optimized with useMemo, useCallback

import { useState, useEffect, useMemo, useCallback } from 'react'
import type { OrderType, OrderSide } from '@/types/market'
import type { MarketStats24h } from '@/types/market'
import { Tabs, Tab } from './ui/Tabs'

interface OrderFormProps {
  symbol: string
  marketStats?: MarketStats24h
}

export function OrderForm({ symbol, marketStats }: OrderFormProps) {
  const [orderType, setOrderType] = useState<OrderType>('limit')
  const [side, setSide] = useState<OrderSide>('buy')
  const [price, setPrice] = useState<string>('')
  const [amount, setAmount] = useState<string>('')
  const [percent, setPercent] = useState<number | null>(null)

  const lastPrice = useMemo(() => marketStats?.last_price || 0, [marketStats?.last_price])

  useEffect(() => {
    if (orderType === 'limit' && !price && lastPrice > 0) {
      setPrice(lastPrice.toFixed(8))
    }
  }, [lastPrice, orderType, price])

  const handlePercentClick = useCallback((pct: number) => {
    setPercent(pct)
    // In production, calculate available balance and set amount
    // For demo, we'll just set a placeholder
    if (lastPrice > 0) {
      const balance = 1000 // Demo balance
      const calculatedAmount = (balance * pct) / 100 / lastPrice
      setAmount(calculatedAmount.toFixed(8))
    }
  }, [lastPrice])

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (orderType === 'limit' && (!price || parseFloat(price) <= 0)) {
      setError('Price is required for limit orders')
      return
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be > 0')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'demo-user-1', // TODO: Replace with actual auth
        },
        body: JSON.stringify({
          marketSymbol: symbol,
          side,
          type: orderType,
          price: orderType === 'limit' ? parseFloat(price) : undefined,
          quantity: parseFloat(amount),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to place order')
      }

      const result = await response.json()

      // Clear form on success
      setPrice('')
      setAmount('')
      setPercent(null)

      // Show success message (optional)
      console.log('Order placed successfully:', result)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to place order'
      setError(errorMessage)
      console.error('Error placing order:', err)
    } finally {
      setSubmitting(false)
    }
  }, [orderType, price, amount, side, symbol])

  const total = useMemo(() => {
    return price && amount ? parseFloat(price) * parseFloat(amount) : 0
  }, [price, amount])

  const fee = useMemo(() => total * 0.001, [total]) // 0.1% fee (demo)
  const estimatedTotal = useMemo(() => {
    return side === 'buy' ? total + fee : total - fee
  }, [side, total, fee])

  return (
    <div className="bg-bg-surface rounded-lg overflow-hidden border border-border-subtle">
      {/* Order Type Tabs - Using new Tabs component with theme */}
      <Tabs
        activeTab={orderType}
        onChange={(tab) => setOrderType(tab as OrderType)}
      >
        <Tab value="limit" label="Limit" />
        <Tab value="market" label="Market" />
      </Tabs>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Price Input (only for limit orders) - Binance style: clean input with subtle border */}
        {orderType === 'limit' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-muted">Price</label>
            <div className="relative">
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                step="0.00000001"
                className="w-full px-3 py-2.5 bg-bg-main border border-border-subtle rounded text-sm font-medium text-text-primary focus:outline-none focus:border-accent-primary transition-colors"
                required
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                USDT
              </span>
            </div>
            <div className="text-[10px] text-text-muted">
              Last: <span className="text-text-primary font-medium">${lastPrice.toFixed(8)}</span>
            </div>
          </div>
        )}

        {/* Amount Input - Binance style */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-text-muted">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.00000001"
            className="w-full px-3 py-2.5 bg-bg-main border border-border-subtle rounded text-sm font-medium text-text-primary focus:outline-none focus:border-accent-primary transition-colors"
            required
          />
          {/* Percent buttons - Binance style: compact buttons */}
          <div className="flex gap-1.5 pt-1.5">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentClick(pct)}
                className={`
                  flex-1 px-2 py-1 text-xs font-medium rounded transition-all duration-150
                  ${
                    percent === pct
                      ? 'bg-accent-soft text-accent-primary border border-accent-primary/30'
                      : 'bg-bg-surfaceSoft text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/80 border border-transparent'
                  }
                `}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Total Display - Binance style: clean summary */}
        {orderType === 'limit' && price && amount && (
          <div className="pt-2 space-y-1.5 border-t border-border-subtle">
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">Total</span>
              <span className="text-text-primary font-medium">{total.toFixed(8)} USDT</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">Fee (0.1%)</span>
              <span className="text-text-primary font-medium">{fee.toFixed(8)} USDT</span>
            </div>
            <div className="flex justify-between text-xs pt-1 border-t border-border-subtle">
              <span className="text-text-muted font-medium">
                Est. {side === 'buy' ? 'Cost' : 'Receive'}
              </span>
              <span className="text-text-primary font-semibold">{estimatedTotal.toFixed(8)} USDT</span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-danger-soft/30 border border-danger/30 rounded text-sm text-danger">
            {error}
          </div>
        )}

        {/* Buy/Sell Buttons - Binance style: large, bold buttons */}
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            onClick={() => setSide('buy')}
            disabled={submitting}
            className={`
              flex-1 px-4 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                side === 'buy'
                  ? 'bg-accent-primary text-white hover:bg-accent-primary/90 shadow-lg shadow-accent-primary/20'
                  : 'bg-bg-surfaceSoft text-accent-primary hover:bg-accent-soft/30 border border-accent-primary/20'
              }
              ${submitting ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {submitting ? 'Processing...' : `BUY ${symbol.split('/')[0]}`}
          </button>
          <button
            type="submit"
            onClick={() => setSide('sell')}
            disabled={submitting}
            className={`
              flex-1 px-4 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                side === 'sell'
                  ? 'bg-danger text-white hover:bg-danger/90 shadow-lg shadow-danger/20'
                  : 'bg-bg-surfaceSoft text-danger hover:bg-danger-soft/30 border border-danger/20'
              }
              ${submitting ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {submitting ? 'Processing...' : `SELL ${symbol.split('/')[0]}`}
          </button>
        </div>
      </form>
    </div>
  )
}


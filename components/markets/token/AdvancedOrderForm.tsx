'use client'

// Advanced Order Form Component
// Professional order form with OCO, Trailing Stop, Post-only, IOC, FOK

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export type OrderType = 'limit' | 'market' | 'stop-limit' | 'stop-market' | 'oco' | 'trailing-stop'
export type TimeInForce = 'GTC' | 'IOC' | 'FOK' | 'POST_ONLY'

interface AdvancedOrderFormProps {
  symbol: string
  priceUsd?: number | null
  onOrderSubmit: (order: OrderData) => void
}

export interface OrderData {
  side: 'buy' | 'sell'
  orderType: OrderType
  price?: number
  amount: number
  total?: number
  stopPrice?: number
  trailingPercent?: number
  takeProfitPrice?: number
  stopLossPrice?: number
  timeInForce?: TimeInForce
  reduceOnly?: boolean
}

export function AdvancedOrderForm({ symbol, priceUsd, onOrderSubmit }: AdvancedOrderFormProps) {
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<OrderType>('limit')
  const [timeInForce, setTimeInForce] = useState<TimeInForce>('GTC')
  const [price, setPrice] = useState<string>('')
  const [amount, setAmount] = useState<string>('')
  const [total, setTotal] = useState<string>('')
  const [stopPrice, setStopPrice] = useState<string>('')
  const [trailingPercent, setTrailingPercent] = useState<string>('')
  const [takeProfitPrice, setTakeProfitPrice] = useState<string>('')
  const [stopLossPrice, setStopLossPrice] = useState<string>('')
  const [reduceOnly, setReduceOnly] = useState(false)

  // Set default price
  useState(() => {
    if (priceUsd && orderType === 'limit' && !price) {
      setPrice(priceUsd.toFixed(8))
    }
  })

  // Calculate total
  useState(() => {
    if (price && amount) {
      const totalValue = parseFloat(price) * parseFloat(amount)
      setTotal(totalValue.toFixed(8))
    } else {
      setTotal('')
    }
  })

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if ((orderType === 'limit' || orderType === 'stop-limit') && (!price || parseFloat(price) <= 0)) {
      alert('Please enter a valid price')
      return
    }

    if ((orderType === 'stop-limit' || orderType === 'stop-market') && (!stopPrice || parseFloat(stopPrice) <= 0)) {
      alert('Please enter a valid stop price')
      return
    }

    if (orderType === 'trailing-stop' && (!trailingPercent || parseFloat(trailingPercent) <= 0)) {
      alert('Please enter a valid trailing percent')
      return
    }

    if (orderType === 'oco') {
      if (!takeProfitPrice || !stopLossPrice) {
        alert('Please enter both take profit and stop loss prices')
        return
      }
    }

    const orderData: OrderData = {
      side,
      orderType,
      price: price ? parseFloat(price) : undefined,
      amount: parseFloat(amount),
      total: total ? parseFloat(total) : undefined,
      stopPrice: stopPrice ? parseFloat(stopPrice) : undefined,
      trailingPercent: trailingPercent ? parseFloat(trailingPercent) : undefined,
      takeProfitPrice: takeProfitPrice ? parseFloat(takeProfitPrice) : undefined,
      stopLossPrice: stopLossPrice ? parseFloat(stopLossPrice) : undefined,
      timeInForce: orderType === 'limit' ? timeInForce : undefined,
      reduceOnly,
    }

    onOrderSubmit(orderData)
  }

  const handlePercentClick = (percent: number) => {
    const balance = 1000 // Mock balance
    if (side === 'buy') {
      if (orderType === 'market' && priceUsd) {
        setAmount((balance * percent / 100 / priceUsd).toFixed(8))
      } else if (price) {
        setAmount((balance * percent / 100 / parseFloat(price)).toFixed(8))
      }
    } else {
      const tokenBalance = 100000 // Mock token balance
      setAmount((tokenBalance * percent / 100).toFixed(8))
    }
  }

  return (
    <div className="overflow-hidden bg-bg-surface">
      {/* Buy/Sell Tabs */}
      <div className="grid grid-cols-2 border-b border-border-medium">
        <button
          onClick={() => setSide('buy')}
          className={`px-4 py-3.5 text-sm font-bold transition-all duration-200 relative ${
            side === 'buy'
              ? 'bg-success-soft/30 text-success'
              : 'text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/50'
          }`}
        >
          Buy {symbol}
          {side === 'buy' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-success"></span>
          )}
        </button>
        <button
          onClick={() => setSide('sell')}
          className={`px-4 py-3.5 text-sm font-bold transition-all duration-200 relative ${
            side === 'sell'
              ? 'bg-danger-soft/30 text-danger'
              : 'text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/50'
          }`}
        >
          Sell {symbol}
          {side === 'sell' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-danger"></span>
          )}
        </button>
      </div>

      <div className="p-5">
        {/* Order Type Selector */}
        <div className="mb-4">
          <label className="mb-2 block text-xs font-semibold text-text-muted">Order Type</label>
          <select
            value={orderType}
            onChange={(e) => setOrderType(e.target.value as OrderType)}
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
          >
            <option value="limit">Limit</option>
            <option value="market">Market</option>
            <option value="stop-limit">Stop Limit</option>
            <option value="stop-market">Stop Market</option>
            <option value="oco">OCO (One-Cancels-Other)</option>
            <option value="trailing-stop">Trailing Stop</option>
          </select>
        </div>

        {/* Time In Force (for Limit orders) */}
        {orderType === 'limit' && (
          <div className="mb-4">
            <label className="mb-2 block text-xs font-semibold text-text-muted">Time In Force</label>
            <div className="flex gap-2 rounded-lg bg-bg-surfaceSoft/50 p-1">
              {(['GTC', 'IOC', 'FOK', 'POST_ONLY'] as TimeInForce[]).map((tif) => (
                <button
                  key={tif}
                  onClick={() => setTimeInForce(tif)}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-bold transition-all ${
                    timeInForce === tif
                      ? 'bg-accent-primary text-white'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {tif === 'GTC' ? 'GTC' : tif === 'IOC' ? 'IOC' : tif === 'FOK' ? 'FOK' : 'Post-Only'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Price (Limit, Stop-Limit, OCO) */}
        {(orderType === 'limit' || orderType === 'stop-limit' || orderType === 'oco') && (
          <div className="mb-3 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-text-muted">Price (USDT)</label>
              {priceUsd && (
                <button
                  onClick={() => setPrice(priceUsd.toFixed(8))}
                  className="text-accent-primary hover:text-accent-hover"
                >
                  Market: ${priceUsd.toFixed(8)}
                </button>
              )}
            </div>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.0"
              step="any"
              className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            />
          </div>
        )}

        {/* Stop Price (Stop-Limit, Stop-Market) */}
        {(orderType === 'stop-limit' || orderType === 'stop-market') && (
          <div className="mb-3 space-y-1">
            <label className="text-xs font-semibold text-text-muted">Stop Price (USDT)</label>
            <input
              type="number"
              value={stopPrice}
              onChange={(e) => setStopPrice(e.target.value)}
              placeholder="0.0"
              step="any"
              className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            />
          </div>
        )}

        {/* Trailing Stop */}
        {orderType === 'trailing-stop' && (
          <div className="mb-3 space-y-1">
            <label className="text-xs font-semibold text-text-muted">Trailing Percent (%)</label>
            <input
              type="number"
              value={trailingPercent}
              onChange={(e) => setTrailingPercent(e.target.value)}
              placeholder="1.0"
              step="0.1"
              min="0.1"
              max="50"
              className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
            />
            <p className="text-[10px] text-text-muted">
              Order will trail the price by {trailingPercent || '0'}%
            </p>
          </div>
        )}

        {/* OCO - Take Profit & Stop Loss */}
        {orderType === 'oco' && (
          <div className="mb-3 space-y-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-muted">Take Profit Price (USDT)</label>
              <input
                type="number"
                value={takeProfitPrice}
                onChange={(e) => setTakeProfitPrice(e.target.value)}
                placeholder="0.0"
                step="any"
                className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-muted">Stop Loss Price (USDT)</label>
              <input
                type="number"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(e.target.value)}
                placeholder="0.0"
                step="any"
                className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
              />
            </div>
            <p className="text-[10px] text-text-muted">
              When one order executes, the other will be cancelled
            </p>
          </div>
        )}

        {/* Amount */}
        <div className="mb-3 space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label className="font-semibold text-text-muted">Amount ({symbol})</label>
            <div className="flex gap-1">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  onClick={() => handlePercentClick(pct)}
                  className="px-2 py-0.5 rounded text-xs font-semibold text-accent-primary hover:bg-accent-soft/20 transition-colors"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            step="any"
            className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-3 py-2 text-sm font-semibold text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary/20"
          />
        </div>

        {/* Total (Limit orders) */}
        {(orderType === 'limit' || orderType === 'stop-limit') && (
          <div className="mb-3 space-y-1">
            <label className="text-xs font-semibold text-text-muted">Total (USDT)</label>
            <input
              type="text"
              value={total}
              readOnly
              placeholder="0.0"
              className="w-full rounded border border-border-subtle bg-bg-surfaceSoft/50 px-4 py-2.5 text-sm font-medium text-text-muted focus:outline-none"
            />
          </div>
        )}

        {/* Reduce Only Toggle */}
        <div className="mb-3 flex items-center justify-between rounded border border-border-subtle bg-bg-surfaceSoft/50 p-2">
          <label className="text-xs font-semibold text-text-muted">Reduce Only</label>
          <button
            onClick={() => setReduceOnly(!reduceOnly)}
            className={`relative h-5 w-9 rounded-full transition-colors ${
              reduceOnly ? 'bg-accent-primary' : 'bg-border-medium'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                reduceOnly ? 'translate-x-4' : ''
              }`}
            />
          </button>
        </div>

        {/* Submit Button */}
        <Button
          variant={side === 'buy' ? 'accent' : 'danger'}
          size="lg"
          onClick={handleSubmit}
          disabled={!amount || parseFloat(amount) <= 0}
          className="w-full py-4 text-base font-extrabold shadow-glow hover:shadow-glow-lg transition-all duration-300"
        >
          {side === 'buy' ? 'Buy' : 'Sell'} {symbol}
        </Button>

        {/* Non-custodial Badge */}
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-accent-primary/20 bg-accent-soft/10 px-3 py-2">
          <svg className="h-3 w-3 text-accent-primary" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
          </svg>
          <p className="text-[10px] font-semibold text-accent-primary">
            Non-Custodial · No KYC · No Deposits
          </p>
        </div>
      </div>
    </div>
  )
}


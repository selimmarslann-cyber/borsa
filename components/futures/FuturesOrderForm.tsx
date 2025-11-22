'use client'

// Futures Order Form Component
// Binance Futures-style order form for opening positions

import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Tabs, Tab } from '../ui/Tabs'
import type { ChainId } from '@/types/chain'
import type { PositionSide, PerpOrderType } from '@/types/perps'

interface FuturesOrderFormProps {
  chain: ChainId
  symbol: string
  walletAddress: string
}

export function FuturesOrderForm({ chain, symbol, walletAddress }: FuturesOrderFormProps) {
  const [marginType, setMarginType] = useState<'isolated' | 'cross'>('isolated')
  const [side, setSide] = useState<PositionSide>('long')
  const [orderType, setOrderType] = useState<PerpOrderType>('market')
  const [leverage, setLeverage] = useState(5)
  const [collateral, setCollateral] = useState('')
  const [limitPrice, setLimitPrice] = useState('')
  const [stopPrice, setStopPrice] = useState('')
  const [takeProfit, setTakeProfit] = useState('')
  const [stopLoss, setStopLoss] = useState('')
  const [loading, setLoading] = useState(false)

  const handleOpenPosition = async () => {
    if (!collateral || parseFloat(collateral) <= 0) {
      alert('Please enter collateral amount')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/perps/open-position', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chain,
          symbol,
          side,
          leverage,
          collateralAmount: parseFloat(collateral),
          orderType,
          limitPrice: limitPrice ? parseFloat(limitPrice) : undefined,
          stopPrice: stopPrice ? parseFloat(stopPrice) : undefined,
          takeProfitPrice: takeProfit ? parseFloat(takeProfit) : undefined,
          stopLossPrice: stopLoss ? parseFloat(stopLoss) : undefined,
          walletAddress,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to build transaction')
      }

      // Transaction data ready - user must sign via wallet
      if (window.ethereum) {
        try {
          const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
              from: walletAddress,
              to: data.txData.to,
              value: data.txData.value,
              data: data.txData.data,
              gas: data.txData.gasLimit,
            }],
          })

          alert(`Transaction sent: ${txHash}`)
          // Reset form
          setCollateral('')
          setLimitPrice('')
          setStopPrice('')
          setTakeProfit('')
          setStopLoss('')
        } catch (err: any) {
          alert(`Transaction failed: ${err.message}`)
        }
      } else {
        alert('Please copy transaction data and send via your wallet')
        console.log('Transaction data:', data.txData)
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col p-4">
      <h2 className="mb-4 text-lg font-semibold">Place Order</h2>

      {/* Margin Type */}
      <div className="mb-4">
        <Tabs value={marginType} onChange={(v) => setMarginType(v as 'isolated' | 'cross')}>
          <Tab value="isolated">Isolated</Tab>
          <Tab value="cross">Cross</Tab>
        </Tabs>
      </div>

      {/* Side Selection */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Button
          variant={side === 'long' ? 'primary' : 'outline'}
          onClick={() => setSide('long')}
          className={side === 'long' ? 'bg-accent-primary' : ''}
        >
          Long
        </Button>
        <Button
          variant={side === 'short' ? 'danger' : 'outline'}
          onClick={() => setSide('short')}
          className={side === 'short' ? 'bg-danger' : ''}
        >
          Short
        </Button>
      </div>

      {/* Order Type */}
      <div className="mb-4">
        <Tabs value={orderType} onChange={(v) => setOrderType(v as PerpOrderType)}>
          <Tab value="market">Market</Tab>
          <Tab value="limit">Limit</Tab>
          <Tab value="stop_market">Stop</Tab>
        </Tabs>
      </div>

      {/* Leverage Slider */}
      <div className="mb-4">
        <label className="mb-2 block text-sm text-text-muted">
          Leverage: {leverage}x
        </label>
        <input
          type="range"
          min="1"
          max="20"
          value={leverage}
          onChange={(e) => setLeverage(parseInt(e.target.value))}
          className="w-full"
        />
        <div className="mt-1 flex justify-between text-xs text-text-muted">
          <span>1x</span>
          <span>20x</span>
        </div>
      </div>

      {/* Collateral Input */}
      <div className="mb-4">
        <label className="mb-2 block text-sm text-text-muted">Collateral</label>
        <input
          type="number"
          value={collateral}
          onChange={(e) => setCollateral(e.target.value)}
          placeholder="0.00"
          className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
        />
      </div>

      {/* Limit Price (for limit orders) */}
      {orderType === 'limit' && (
        <div className="mb-4">
          <label className="mb-2 block text-sm text-text-muted">Limit Price</label>
          <input
            type="number"
            value={limitPrice}
            onChange={(e) => setLimitPrice(e.target.value)}
            placeholder="0.00"
            className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
          />
        </div>
      )}

      {/* Stop Price (for stop orders) */}
      {orderType === 'stop_market' && (
        <div className="mb-4">
          <label className="mb-2 block text-sm text-text-muted">Stop Price</label>
          <input
            type="number"
            value={stopPrice}
            onChange={(e) => setStopPrice(e.target.value)}
            placeholder="0.00"
            className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
          />
        </div>
      )}

      {/* TP/SL */}
      <div className="mb-4 space-y-2">
        <div>
          <label className="mb-2 block text-sm text-text-muted">Take Profit (Optional)</label>
          <input
            type="number"
            value={takeProfit}
            onChange={(e) => setTakeProfit(e.target.value)}
            placeholder="0.00"
            className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm text-text-muted">Stop Loss (Optional)</label>
          <input
            type="number"
            value={stopLoss}
            onChange={(e) => setStopLoss(e.target.value)}
            placeholder="0.00"
            className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button
        variant={side === 'long' ? 'primary' : 'danger'}
        onClick={handleOpenPosition}
        disabled={loading || !symbol}
        className="w-full"
      >
        {loading ? 'Preparing...' : `${side === 'long' ? 'Open Long' : 'Open Short'}`}
      </Button>

      <p className="mt-4 text-xs text-text-muted text-center">
        Position will be opened on perp protocol. You control your funds.
      </p>
    </div>
  )
}


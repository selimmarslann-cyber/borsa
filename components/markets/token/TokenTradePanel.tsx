'use client'

// Token Trade Panel Component
// Non-custodial swap panel for token detail page

import { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ConnectModal } from '@/components/wallet/ConnectModal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface TokenTradePanelProps {
  symbol: string
  chainId: number
  tokenAddress: string
  priceUsd?: number | null
}

const QUOTE_TOKENS = [
  { symbol: 'USDC', address: '0xUSDC' },
  { symbol: 'USDT', address: '0xUSDT' },
  { symbol: 'WETH', address: '0xWETH' },
  { symbol: 'ETH', address: 'ETH' },
]

export function TokenTradePanel({ symbol, chainId, tokenAddress, priceUsd }: TokenTradePanelProps) {
  const { isConnected, address } = useWallet()
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit')
  const [price, setPrice] = useState<string>('')
  const [amount, setAmount] = useState<string>('')
  const [total, setTotal] = useState<string>('')
  const [stopPrice, setStopPrice] = useState<string>('')
  const [showStopOrder, setShowStopOrder] = useState(false)

  // Set default price when priceUsd changes
  useEffect(() => {
    if (priceUsd && orderType === 'limit' && !price) {
      setPrice(priceUsd.toFixed(8))
    }
  }, [priceUsd, orderType])

  // Calculate total
  useEffect(() => {
    if (price && amount) {
      const totalValue = parseFloat(price) * parseFloat(amount)
      setTotal(totalValue.toFixed(8))
    } else {
      setTotal('')
    }
  }, [price, amount])

  const handleSubmit = async () => {
    if (!isConnected) {
      setIsConnectModalOpen(true)
      return
    }

    if (orderType === 'limit' && (!price || parseFloat(price) <= 0)) {
      alert('Please enter a valid price')
      return
    }

    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    // TODO: Submit order to API
    console.log('Place order:', {
      side,
      orderType,
      price: orderType === 'limit' ? parseFloat(price) : undefined,
      amount: parseFloat(amount),
      stopPrice: showStopOrder && stopPrice ? parseFloat(stopPrice) : undefined,
      symbol,
      chainId,
      tokenAddress,
    })
  }

  const handlePercentClick = (percent: number) => {
    // In production, get actual balance
    const balance = 1000 // Mock balance
    if (side === 'buy') {
      if (orderType === 'market' && priceUsd) {
        setAmount((balance * percent / 100 / priceUsd).toFixed(8))
      } else if (price) {
        setAmount((balance * percent / 100 / parseFloat(price)).toFixed(8))
      }
    } else {
      // For sell, use token balance
      const tokenBalance = 100000 // Mock token balance
      setAmount((tokenBalance * percent / 100).toFixed(8))
    }
  }

  return (
    <>
      <div className="overflow-hidden bg-bg-surface">
          {/* Premium Buy/Sell Tabs - Binance Style */}
        <div className="grid grid-cols-2 border-b border-border-medium">
          <button
            onClick={() => setSide('buy')}
            className={`px-4 py-3 text-sm font-bold transition-all duration-200 relative min-h-[48px] focus:outline-none focus:ring-2 focus:ring-success focus:ring-offset-2 ${
              side === 'buy'
                ? 'bg-success-soft/30 text-success'
                : 'text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/50'
            }`}
            aria-label="Buy tab"
          >
            Buy {symbol}
            {side === 'buy' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-success"></span>
            )}
          </button>
          <button
            onClick={() => setSide('sell')}
            className={`px-4 py-3 text-sm font-bold transition-all duration-200 relative min-h-[48px] focus:outline-none focus:ring-2 focus:ring-danger focus:ring-offset-2 ${
              side === 'sell'
                ? 'bg-danger-soft/30 text-danger'
                : 'text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/50'
            }`}
            aria-label="Sell tab"
          >
            Sell {symbol}
            {side === 'sell' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-danger"></span>
            )}
          </button>
        </div>

        <div className="p-5">
          {/* Premium Order Type Tabs */}
          <div className="mb-4 flex gap-2 rounded-lg bg-bg-surfaceSoft/50 p-1">
            <button
              onClick={() => setOrderType('limit')}
              className={`flex-1 rounded-md px-3 py-2 text-xs font-bold transition-all duration-200 ${
                orderType === 'limit'
                  ? 'bg-accent-primary text-white shadow-glow'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Limit
            </button>
            <button
              onClick={() => setOrderType('market')}
              className={`flex-1 rounded-md px-3 py-2 text-xs font-bold transition-all duration-200 ${
                orderType === 'market'
                  ? 'bg-accent-primary text-white shadow-glow'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Market
            </button>
          </div>

          {/* Price (Limit orders only) */}
          {orderType === 'limit' && (
            <div className="mb-4">
              <Input
                type="number"
                label="Price (USDT)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.0"
                step="any"
                variant="default"
                rightIcon={
                  priceUsd ? (
                    <button
                      onClick={() => setPrice(priceUsd.toFixed(8))}
                      className="text-xs font-semibold text-accent-primary hover:text-accent-hover transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-1"
                      type="button"
                    >
                      Market: ${priceUsd.toFixed(8)}
                    </button>
                  ) : undefined
                }
              />
            </div>
          )}

          {/* Amount */}
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-text-muted">Amount ({symbol})</label>
              <div className="flex gap-1">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => handlePercentClick(pct)}
                    className="px-2 py-0.5 rounded text-xs font-semibold text-accent-primary hover:bg-accent-soft/20 transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-1"
                    type="button"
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
              placeholder="0.0"
              step="any"
              variant="default"
            />
          </div>

          {/* Total */}
          {orderType === 'limit' && (
            <div className="mb-4">
              <Input
                type="text"
                label="Total (USDT)"
                value={total}
                readOnly
                placeholder="0.0"
                variant="default"
                disabled
              />
            </div>
          )}

          {/* Stop Order Toggle */}
          <div className="mb-4 flex items-center justify-between rounded border border-border-subtle bg-bg-surfaceSoft/50 p-3">
            <label className="text-xs font-semibold text-text-muted">Stop Order</label>
            <button
              onClick={() => setShowStopOrder(!showStopOrder)}
              className={`relative h-6 w-11 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
                showStopOrder ? 'bg-accent-primary' : 'bg-border-medium'
              }`}
              type="button"
              aria-label={showStopOrder ? 'Disable stop order' : 'Enable stop order'}
              aria-pressed={showStopOrder}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  showStopOrder ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          {/* Stop Price (if enabled) */}
          {showStopOrder && (
            <div className="mb-4">
              <Input
                type="number"
                label="Stop Price (USDT)"
                value={stopPrice}
                onChange={(e) => setStopPrice(e.target.value)}
                placeholder="0.0"
                step="any"
                variant="default"
              />
            </div>
          )}

          {/* Premium Submit Button */}
          <Button
            variant={side === 'buy' ? 'accent' : 'danger'}
            size="lg"
            onClick={handleSubmit}
            disabled={!amount || parseFloat(amount) <= 0 || (orderType === 'limit' && (!price || parseFloat(price) <= 0))}
            className="w-full py-4 text-base font-extrabold shadow-glow hover:shadow-glow-lg transition-all duration-300"
          >
            {side === 'buy' ? 'Buy' : 'Sell'} {symbol}
          </Button>

          {/* Premium Non-custodial Badge */}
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

      {/* Connect Modal */}
      <ConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={() => setIsConnectModalOpen(false)}
      />
    </>
  )
}


// Swap Page
// Token swap interface

'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MarketChart } from '@/components/MarketChart'

export default function SwapPage() {
  const searchParams = useSearchParams()
  const tokenParam = searchParams.get('token')

  const [fromToken, setFromToken] = useState('ETH')
  const [toToken, setToToken] = useState('USDT')
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [selectedChain, setSelectedChain] = useState('ethereum')
  const [priceImpact, setPriceImpact] = useState(0)
  const [minReceive, setMinReceive] = useState('')
  const [slippage, setSlippage] = useState(0.5)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (tokenParam) {
      setToToken(tokenParam.split('/')[0] || tokenParam)
    }
  }, [tokenParam])

  useEffect(() => {
    if (fromAmount && parseFloat(fromAmount) > 0) {
      fetchQuote()
    } else {
      setToAmount('')
      setPriceImpact(0)
      setMinReceive('')
    }
  }, [fromAmount, fromToken, toToken, selectedChain])

  const fetchQuote = async () => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/swap/quote?fromToken=${fromToken}&toToken=${toToken}&amount=${fromAmount}&chainId=${selectedChain}`
      )
      const data = await res.json()
      if (data.quote) {
        setToAmount(data.quote.estimatedAmountOut || '')
        setPriceImpact(data.quote.priceImpact || 0)
        setMinReceive(data.quote.minReceive || '')
      }
    } catch (error) {
      console.error('Error fetching quote:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSwap = () => {
    // Mock swap execution
    console.log('Mock swap tx:', {
      fromToken,
      toToken,
      fromAmount,
      toAmount,
      selectedChain,
      txData: {
        to: '0x0000000000000000000000000000000000000000',
        data: '0x',
        value: '0',
      },
    })
    alert('Mock swap transaction prepared. In production, this would be sent to your wallet for signing.')
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-3">
          {/* Left: Swap Form */}
          <div className="lg:col-span-2">
            <Card variant="surface" className="p-8 border-border-medium">
              <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-text-primary mb-2">Swap Tokens</h1>
                <p className="text-sm text-text-muted">Trade across multiple DEXes with best rates</p>
              </div>

              {/* Network Selector */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-semibold text-text-muted">Network</label>
                <select
                  value={selectedChain}
                  onChange={(e) => setSelectedChain(e.target.value)}
                  className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-4 py-2.5 text-sm font-medium text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-main disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:border-border-medium"
                >
                  <option value="ethereum">Ethereum</option>
                  <option value="bsc">BSC</option>
                  <option value="arbitrum">Arbitrum</option>
                  <option value="zksync-era">zkSync Era</option>
                  <option value="base">Base</option>
                  <option value="optimism">Optimism</option>
                </select>
              </div>

              {/* From Token */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-semibold text-text-muted">From</label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      type="text"
                      value={fromToken}
                      onChange={(e) => setFromToken(e.target.value)}
                      placeholder="Select token"
                      variant="default"
                    />
                  </div>
                  <div className="w-36">
                    <Input
                      type="number"
                      value={fromAmount}
                      onChange={(e) => setFromAmount(e.target.value)}
                      placeholder="0.0"
                      variant="default"
                    />
                  </div>
                </div>
              </div>

              {/* Swap Arrow */}
              <div className="mb-4 flex justify-center">
                <button className="group rounded-full border-2 border-border-medium bg-bg-surface p-3 hover:bg-bg-surfaceSoft hover:border-accent-primary hover:shadow-glow transition-all duration-200">
                  <svg className="w-5 h-5 text-text-muted group-hover:text-accent-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </button>
              </div>

              {/* To Token */}
              <div className="mb-4">
                <label className="mb-2 block text-xs font-semibold text-text-muted">To</label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      type="text"
                      value={toToken}
                      onChange={(e) => setToToken(e.target.value)}
                      placeholder="Select token"
                      variant="default"
                    />
                  </div>
                  <div className="w-36">
                    <Input
                      type="text"
                      value={toAmount || '0.0'}
                      readOnly
                      placeholder="0.0"
                      variant="default"
                      disabled
                    />
                  </div>
                </div>
              </div>

              {/* Swap Info */}
              {toAmount && (
                <Card variant="surfaceSoft" className="mb-6 p-4 border-border-medium">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-text-muted">Price Impact</span>
                      <span className={`text-sm font-semibold ${priceImpact > 1 ? 'text-danger' : 'text-success'}`}>
                        {priceImpact.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-px bg-border-subtle"></div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-text-muted">Min Receive</span>
                      <span className="text-sm font-semibold text-text-primary">{minReceive || toAmount}</span>
                    </div>
                    <div className="h-px bg-border-subtle"></div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-text-muted">Slippage Tolerance</span>
                      <span className="text-sm font-semibold text-text-primary">{slippage}%</span>
                    </div>
                  </div>
                </Card>
              )}

              {/* Swap Button */}
              <Button
                variant="primary"
                onClick={handleSwap}
                disabled={!fromAmount || !toAmount || loading}
                className="w-full py-4 text-base font-bold"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Getting Quote...
                  </span>
                ) : (
                  'Swap Now'
                )}
              </Button>
            </Card>

            {/* Recent Swaps */}
            <Card variant="surface" className="mt-6 p-6">
              <h2 className="mb-4 text-lg font-semibold">Recent Swaps</h2>
              <div className="space-y-2 text-sm text-text-muted">
                <p>No recent swaps</p>
              </div>
            </Card>
          </div>

          {/* Right: Chart */}
          <div className="lg:col-span-1">
            <Card variant="surface" className="p-6 border-border-medium h-full">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-text-primary">Price Chart</h2>
                {toToken && (
                  <div className="text-xs font-medium text-text-muted uppercase tracking-wider">
                    {toToken}
                  </div>
                )}
              </div>
              <div className="h-64 rounded-lg overflow-hidden bg-bg-surfaceSoft border border-border-subtle">
                {toToken ? (
                  <div className="flex h-full items-center justify-center text-text-muted text-sm">
                    Chart will be displayed here
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-text-muted">
                    <div className="text-center">
                      <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <p className="text-sm">Select a token to view chart</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}


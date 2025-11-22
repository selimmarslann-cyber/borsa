// Token Detail Page
// Detailed token information and trading

'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { TokenChart } from '@/components/TokenChart'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export default function TokenDetailPage() {
  const params = useParams()
  const tokenId = params.id as string

  const [tokenData, setTokenData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h')

  useEffect(() => {
    fetchTokenData()
  }, [tokenId])

  const fetchTokenData = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/market/${tokenId}`)
      const data = await res.json()
      setTokenData(data)
    } catch (error) {
      console.error('Error fetching token data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading token data...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold">{tokenData?.symbol || tokenId}</h1>
          <p className="text-text-muted">{tokenData?.name || 'Token'}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Chart */}
          <div className="lg:col-span-2">
            <Card variant="surface" className="p-6">
              {/* Timeframe Selector */}
              <div className="mb-4 flex gap-2">
                {['1m', '5m', '15m', '1h', '4h', '1d'].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setSelectedTimeframe(tf)}
                    className={`rounded px-3 py-1 text-sm transition-colors ${
                      selectedTimeframe === tf
                        ? 'bg-accent-primary text-white'
                        : 'bg-bg-surfaceSoft text-text-muted hover:bg-bg-surface'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              <div className="h-96">
                <TokenChart symbol={tokenId} interval={selectedTimeframe} height={384} />
              </div>
            </Card>
          </div>

          {/* Right: Info & Risk */}
          <div className="space-y-6">
            {/* Token Logo */}
            {tokenData?.logoUrl && (
              <div className="flex justify-center">
                <img
                  src={tokenData.logoUrl}
                  alt={tokenData.name}
                  className="h-16 w-16 rounded-full"
                />
              </div>
            )}
            {/* Price Info */}
            <Card variant="surface" className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Price</h2>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-text-muted">Current Price</div>
                  <div className="text-2xl font-bold text-text-primary">
                    ${tokenData?.price?.toFixed(6) || '0.00'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-text-muted">24h Change</div>
                  <div
                    className={`text-lg font-semibold ${
                      (tokenData?.change24h || 0) >= 0 ? 'text-accent-primary' : 'text-danger'
                    }`}
                  >
                    {(tokenData?.change24h || 0) >= 0 ? '+' : ''}
                    {(tokenData?.change24h || 0).toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div className="text-sm text-text-muted">24h Volume</div>
                  <div className="text-lg font-medium text-text-primary">
                    ${(tokenData?.volume24h || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </Card>

            {/* Risk Panel */}
            <Card variant="surface" className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Risk Assessment</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-muted">Risk Score</span>
                  <MarketRiskBadge
                    riskScore={tokenData?.riskScore}
                    riskLevel={tokenData?.riskLevel}
                  />
                </div>
                <div className="text-sm text-text-muted">
                  {tokenData?.riskLevel === 'low' && 'Low risk token with good liquidity and volume.'}
                  {tokenData?.riskLevel === 'medium' && 'Medium risk. Exercise caution when trading.'}
                  {tokenData?.riskLevel === 'high' && 'High risk token. Trade at your own risk.'}
                </div>
              </div>
            </Card>

            {/* Trade Button */}
            <Link href={`/swap?token=${tokenId}`}>
              <Button variant="primary" className="w-full">
                Trade {tokenId}
              </Button>
            </Link>
          </div>
        </div>

        {/* Top Pools Section */}
        {tokenData?.pools && tokenData.pools.length > 0 && (
          <Card variant="surface" className="mt-6 p-6">
            <h2 className="mb-4 text-lg font-semibold">Top Pools</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border-subtle bg-bg-surfaceSoft">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-muted">DEX</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-muted">Chain</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-muted">Pair</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-text-muted">Liquidity</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-text-muted">24h Volume</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-muted">Pool Address</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenData.pools
                    .sort((a: any, b: any) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0))
                    .slice(0, 10)
                    .map((pool: any, index: number) => {
                      const chainNames: Record<number, string> = {
                        1: 'Ethereum',
                        56: 'BSC',
                        137: 'Polygon',
                        42161: 'Arbitrum',
                        10: 'Optimism',
                        8453: 'Base',
                        324: 'zkSync Era',
                      }
                      return (
                        <tr
                          key={pool.id || index}
                          className="border-b border-border-subtle hover:bg-bg-surfaceSoft"
                        >
                          <td className="px-4 py-3 font-medium">{pool.dexName}</td>
                          <td className="px-4 py-3 text-text-muted">{chainNames[pool.chainId] || `Chain ${pool.chainId}`}</td>
                          <td className="px-4 py-3">
                            {pool.baseToken?.symbol}/{pool.quoteToken?.symbol}
                          </td>
                          <td className="px-4 py-3 text-right">
                            ${(pool.liquidityUsd || 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right text-text-muted">
                            ${(pool.volume24hUsd || 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-xs text-text-muted">
                            <a
                              href={`https://etherscan.io/address/${pool.pairAddress}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-accent-primary transition-colors"
                            >
                              {pool.pairAddress.slice(0, 6)}...{pool.pairAddress.slice(-4)}
                            </a>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}


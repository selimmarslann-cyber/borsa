// High Voltage New Today Tab
// Tokens listed in the last 24 hours

'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useHighVoltageNewToday } from '@/hooks/useHighVoltageNewToday'
import { useTradeAction } from './useTradeAction'
import type { HighVoltageToken } from '@/types/highVoltage'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export function HighVoltageNewTab() {
  const { handleTrade } = useTradeAction()
  
  // Fetch new tokens from API
  const { tokens: newTokens, isLoading } = useHighVoltageNewToday()

  const formatPrice = (price: number | null): string => {
    if (price === null || price === undefined || isNaN(price) || price === 0) return '-'
    if (price < 0.0001) return `$${price.toExponential(2)}`
    if (price < 1) return `$${price.toFixed(6)}`
    return `$${price.toFixed(2)}`
  }

  const formatVolume = (volume: number | null): string => {
    if (volume === null || volume === undefined || isNaN(volume) || volume === 0) return '-'
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(2)}M`
    if (volume >= 1000) return `$${(volume / 1000).toFixed(2)}K`
    return `$${volume.toFixed(2)}`
  }

  // Calculate time since listing from listedAt
  const getTimeSinceListing = (token: HighVoltageToken) => {
    if (!token.listedAt) return 'Unknown'
    const listedTime = new Date(token.listedAt).getTime()
    const now = Date.now()
    const hours = Math.floor((now - listedTime) / (1000 * 60 * 60))
    
    if (hours === 0) return 'Just now'
    if (hours === 1) return '1h ago'
    return `${hours}h ago`
  }

  return (
    <div className="space-y-6">
      <Card variant="surface" className="overflow-hidden">
        <div className="p-4 border-b border-border-medium">
          <h3 className="text-lg font-bold text-text-primary">New Tokens (Last 24h)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Pair</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Price</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">ROI Since Listing</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Liquidity</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">NEX Risk Score</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Time Since Listing</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && newTokens.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    Loading new tokens...
                  </td>
                </tr>
              ) : newTokens.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    No new tokens found in the last 24 hours
                  </td>
                </tr>
              ) : (
                newTokens.map((token) => {
                  const roiSinceListing = token.roi24h || token.change24h || 0
                  return (
                    <tr
                      key={token.id}
                      className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-all cursor-pointer"
                      onClick={() => handleTrade(token)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-bold text-sm text-text-primary">{token.symbol}</div>
                            <div className="text-xs text-text-muted">{token.name}</div>
                          </div>
                          <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold uppercase bg-bg-surfaceSoft border border-border-subtle text-text-muted">
                            {token.chain}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="font-semibold text-sm text-text-primary">
                          {formatPrice(token.price)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className={`font-bold text-sm ${roiSinceListing >= 0 ? 'text-success' : 'text-danger'}`}>
                          {roiSinceListing >= 0 ? '+' : ''}{roiSinceListing.toFixed(2)}%
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="font-medium text-sm text-text-primary">
                          {formatVolume(token.liquidityUsd)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <MarketRiskBadge
                          riskLevel={(token.risk || 'Medium').toLowerCase()}
                          riskScore={token.nexRiskScore || 50}
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="text-sm text-text-muted">
                          {getTimeSinceListing(token)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleTrade(token)
                          }}
                          className="text-xs"
                        >
                          Trade
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}


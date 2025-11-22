// High Voltage Solana Degens Tab
// Pre-filtered Solana high volatility tokens

'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useHighVoltageScanner } from '@/hooks/useHighVoltageScanner'
import { useTradeAction } from './useTradeAction'
import type { HighVoltageToken } from '@/types/highVoltage'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export function HighVoltageSolanaTab() {
  const { handleTrade } = useTradeAction()
  
  // Fetch Solana tokens
  const { tokens: solanaTokens, isLoading } = useHighVoltageScanner({
    chain: 'solana',
    timeframe: '1h',
  })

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

  const getPumpStatusIcon = (status?: string) => {
    switch (status) {
      case 'live': return '⚡'
      case 'cooldown': return '🧊'
      case 'rug_risk': return '💀'
      default: return '-'
    }
  }

  const getWhaleIcon = (activity?: string) => {
    switch (activity) {
      case 'heavy': return '🐋'
      case 'light': return '🐬'
      default: return '-'
    }
  }

  return (
    <div className="space-y-6">
      <Card variant="surface" className="p-4">
        <p className="text-sm text-text-muted">
          Solana Degens – ultra high volatility tokens on Solana.
        </p>
      </Card>

      {/* Solana Tokens Table */}
      <Card variant="surface" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="border-b border-border-medium bg-bg-surfaceSoft/95 backdrop-blur-sm sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Pair</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Price</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">ROI</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Volume</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Liquidity</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">NEX Risk</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Pump Status</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Whale</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && solanaTokens.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    Loading Solana tokens...
                  </td>
                </tr>
              ) : solanaTokens.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    No Solana tokens found
                  </td>
                </tr>
              ) : (
                solanaTokens.map((token) => (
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
                      <div className="space-y-0.5">
                        {token.roi1h !== undefined && (
                          <div className={`font-bold text-xs ${token.roi1h >= 0 ? 'text-success' : 'text-danger'}`}>
                            {token.roi1h >= 0 ? '+' : ''}{token.roi1h.toFixed(2)}%
                          </div>
                        )}
                        {token.roi24h !== undefined && (
                          <div className="text-xs text-text-muted">24h: {token.roi24h >= 0 ? '+' : ''}{token.roi24h.toFixed(2)}%</div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="space-y-0.5">
                        <div className="font-medium text-xs text-text-primary">
                          {formatVolume(token.volume1h)}
                        </div>
                        <div className="text-xs text-text-muted">
                          {formatVolume(token.volume24h)} 24h
                        </div>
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
                    <td className="px-4 py-3 text-center">
                      <span className="text-lg" title={token.pumpStatus || 'normal'}>
                        {getPumpStatusIcon(token.pumpStatus)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-lg" title={token.whaleActivity || 'none'}>
                        {getWhaleIcon(token.whaleActivity)}
                      </span>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}


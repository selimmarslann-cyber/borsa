// High Voltage AI Picks Tab
// Tokens sorted by composite score (high ROI + good volume + acceptable risk)

'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useHighVoltageAIPicks } from '@/hooks/useHighVoltageAIPicks'
import { useTradeAction } from './useTradeAction'
import type { HighVoltageToken } from '@/types/highVoltage'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export function HighVoltageAIPicks() {
  const { handleTrade } = useTradeAction()
  
  // Fetch AI picks from API
  const { tokens: aiPicks, isLoading } = useHighVoltageAIPicks()

  const getReasoning = (token: HighVoltageToken): string => {
    const parts: string[] = []
    
    if ((token.roi1h || 0) > 30) {
      parts.push('Strong 1h momentum')
    }
    
    if ((token.nexRiskScore || 50) < 60) {
      parts.push('medium risk score')
    } else {
      parts.push('higher risk')
    }
    
    if ((token.liquidityUsd || 0) > 100000) {
      parts.push('locked liquidity')
    }
    
    return parts.length > 0 
      ? parts.join(' with ') + '.'
      : 'Balanced metrics across ROI, volume, and risk.'
  }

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

  if (isLoading && aiPicks.length === 0) {
    return (
      <div className="text-center py-12 text-text-muted">
        Loading AI picks...
      </div>
    )
  }

  if (aiPicks.length === 0) {
    return (
      <div className="text-center py-12 text-text-muted">
        No AI picks available at the moment.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {aiPicks.map((token, index) => {
        const reasoning = getReasoning(token)
        return (
          <Card key={token.id} variant="surface" className="p-6 hover:bg-bg-surfaceSoft/50 transition-all">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent-soft/20 text-accent-primary font-bold text-sm">
                    #{index + 1}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-text-primary">{token.symbol}</div>
                    <div className="text-sm text-text-muted">{token.name} · {token.chain}</div>
                  </div>
                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold uppercase bg-bg-surfaceSoft border border-border-subtle text-text-muted">
                    {token.chain}
                  </span>
                </div>
                
                <p className="text-sm text-text-muted mb-4">{reasoning}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-text-muted mb-1">ROI 1h</div>
                    <div className={`font-bold text-sm ${(token.roi1h || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                      {token.roi1h !== undefined ? (token.roi1h >= 0 ? '+' : '') + token.roi1h.toFixed(2) + '%' : '-'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted mb-1">Volume 1h</div>
                    <div className="font-bold text-sm text-text-primary">
                      {formatVolume(token.volume1h)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted mb-1">Liquidity</div>
                    <div className="font-bold text-sm text-text-primary">
                      {formatVolume(token.liquidityUsd)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted mb-1">NEX Risk Score</div>
                    <div className="flex items-center gap-2">
                      <MarketRiskBadge
                        riskLevel={(token.risk || 'Medium').toLowerCase()}
                        riskScore={token.nexRiskScore || 50}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-2 md:min-w-[120px]">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleTrade(token)}
                  className="w-full"
                >
                  Trade
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    // Add to watchlist functionality (placeholder)
                    console.log('Add to watchlist:', token.id)
                  }}
                  className="w-full"
                >
                  Add to Watchlist
                </Button>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}


// High Voltage Overview Tab
// KPI cards and top tokens by ROI/volume

'use client'

import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useHighVoltageScanner } from '@/hooks/useHighVoltageScanner'
import { useTradeAction } from './useTradeAction'
import type { HighVoltageToken } from '@/types/highVoltage'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export function HighVoltageOverview() {
  const { handleTrade } = useTradeAction()
  
  // Fetch all chains with 24h timeframe for overview
  const { tokens, isLoading } = useHighVoltageScanner({
    chain: 'all',
    timeframe: '24h',
  })

  const kpis = useMemo(() => {
    if (tokens.length === 0) return {
      topROI24h: null,
      biggestVolumeSpike1h: null,
      newTokens24h: 0,
      mostRiskyChain: null,
    }
    
    // Top ROI 24h
    const topROI = [...tokens].sort((a, b) => (b.roi24h || b.change24h || 0) - (a.roi24h || a.change24h || 0))[0]
    
    // Biggest 1h volume spike
    const biggestVolume = [...tokens].sort((a, b) => (b.volume1h || 0) - (a.volume1h || 0))[0]
    
    // New tokens count
    const newTokens = tokens.filter(t => t.newToken).length
    
    // Most risky chain
    const chainRisk: Record<string, { total: number; count: number }> = {}
    tokens.forEach(t => {
      if (!t.chain) return
      if (!chainRisk[t.chain]) {
        chainRisk[t.chain] = { total: 0, count: 0 }
      }
      chainRisk[t.chain].total += t.nexRiskScore || 50
      chainRisk[t.chain].count += 1
    })
    
    const mostRiskyChain = Object.entries(chainRisk)
      .map(([chain, data]) => ({
        chain,
        avgRiskScore: data.total / data.count,
      }))
      .sort((a, b) => b.avgRiskScore - a.avgRiskScore)[0]

    return {
      topROI24h: topROI ? {
        token: topROI.symbol,
        roi: topROI.roi24h || topROI.change24h || 0,
        chain: topROI.chain,
      } : null,
      biggestVolumeSpike1h: biggestVolume ? {
        token: biggestVolume.symbol,
        volume: biggestVolume.volume1h || 0,
        chain: biggestVolume.chain,
      } : null,
      newTokens24h: newTokens,
      mostRiskyChain: mostRiskyChain || null,
    }
  }, [tokens])

  const top5ByROI = useMemo(() => {
    return [...tokens]
      .sort((a, b) => (b.roi24h || b.change24h || 0) - (a.roi24h || a.change24h || 0))
      .slice(0, 5)
  }, [tokens])

  const top5ByVolume = useMemo(() => {
    return [...tokens]
      .sort((a, b) => (b.volume1h || 0) - (a.volume1h || 0))
      .slice(0, 5)
  }, [tokens])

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

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Top ROI (24h)</div>
          {kpis.topROI24h ? (
            <>
              <div className="text-2xl font-extrabold text-accent-primary mb-1">
                {kpis.topROI24h.token}
              </div>
              <div className="text-lg font-bold text-success">
                +{kpis.topROI24h.roi.toFixed(2)}%
              </div>
              <div className="text-xs text-text-muted mt-1">{kpis.topROI24h.chain}</div>
            </>
          ) : (
            <div className="text-text-muted">-</div>
          )}
        </Card>

        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Biggest 1h Volume Spike</div>
          {kpis.biggestVolumeSpike1h ? (
            <>
              <div className="text-2xl font-extrabold text-text-primary mb-1">
                {kpis.biggestVolumeSpike1h.token}
              </div>
              <div className="text-lg font-bold text-text-primary">
                {formatVolume(kpis.biggestVolumeSpike1h.volume)}
              </div>
              <div className="text-xs text-text-muted mt-1">{kpis.biggestVolumeSpike1h.chain}</div>
            </>
          ) : (
            <div className="text-text-muted">-</div>
          )}
        </Card>

        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">New Tokens (24h)</div>
          <div className="text-3xl font-extrabold text-text-primary">{kpis.newTokens24h}</div>
          <div className="text-xs text-text-muted mt-1">Listed in last 24 hours</div>
        </Card>

        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Most Risky Chain (today)</div>
          {kpis.mostRiskyChain ? (
            <>
              <div className="text-2xl font-extrabold text-danger mb-1">
                {kpis.mostRiskyChain.chain}
              </div>
              <div className="text-lg font-bold text-text-primary">
                Risk: {kpis.mostRiskyChain.avgRiskScore.toFixed(0)}/100
              </div>
            </>
          ) : (
            <div className="text-text-muted">-</div>
          )}
        </Card>
      </div>

      {/* Top Tokens Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 by 24h ROI */}
        <Card variant="surface" className="overflow-hidden">
          <div className="p-4 border-b border-border-medium">
            <h3 className="text-lg font-bold text-text-primary">Top 5 by 24h ROI</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-bg-surfaceSoft/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Token</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">ROI 24h</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Price</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {top5ByROI.map((token) => (
                  <tr key={token.id} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm text-text-primary">{token.symbol}</div>
                      <div className="text-xs text-text-muted">{token.chain}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className={`font-bold text-sm ${(token.roi24h || token.change24h || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                        +{(token.roi24h || token.change24h || 0).toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-medium text-sm text-text-primary">
                        {formatPrice(token.price)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTrade(token)}
                        className="text-xs"
                      >
                        Trade
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Top 5 by 1h Volume */}
        <Card variant="surface" className="overflow-hidden">
          <div className="p-4 border-b border-border-medium">
            <h3 className="text-lg font-bold text-text-primary">Top 5 by 1h Volume Spike</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-bg-surfaceSoft/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Token</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Volume 1h</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Price</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {top5ByVolume.map((token) => (
                  <tr key={token.id} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm text-text-primary">{token.symbol}</div>
                      <div className="text-xs text-text-muted">{token.chain}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-medium text-sm text-text-primary">
                        {formatVolume(token.volume1h)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-medium text-sm text-text-primary">
                        {formatPrice(token.price)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleTrade(token)}
                        className="text-xs"
                      >
                        Trade
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Risk Heatmap by Chain */}
      <Card variant="surface" className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">Risk Heatmap by Chain</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from(new Set(tokens.map(t => t.chain))).map((chain) => {
            const chainTokens = tokens.filter(t => t.chain === chain)
            const avgRisk = chainTokens.reduce((sum, t) => sum + (t.nexRiskScore || 50), 0) / chainTokens.length
            const riskLevel = avgRisk >= 70 ? 'High' : avgRisk >= 40 ? 'Medium' : 'Low'
            
            return (
              <div key={chain} className="text-center">
                <div className="mb-2">
                  <MarketRiskBadge
                    riskLevel={riskLevel.toLowerCase()}
                    riskScore={Math.round(avgRisk)}
                  />
                </div>
                <div className="text-sm font-semibold text-text-primary">{chain}</div>
                <div className="text-xs text-text-muted">{chainTokens.length} tokens</div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}


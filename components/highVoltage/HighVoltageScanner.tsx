// High Voltage Scanner Tab
// Main scanner table for high-risk tokens with filters

'use client'

import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import { useHighVoltageScanner } from '@/hooks/useHighVoltageScanner'
import { useWallet } from '@/hooks/useWallet'
import { buildBridgeParamsForMarket, buildBridgeUrl, isBridgeNeeded } from '@/lib/trading/bridgeHelpers'
import type { HighVoltageToken, HighVoltageTimeframe, HighVoltageChainFilter, HighVoltageRiskFilter } from '@/types/highVoltage'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'

export function HighVoltageScanner() {
  const router = useRouter()
  const { chainId: userChainId } = useWallet()
  const [timeframe, setTimeframe] = useState<HighVoltageTimeframe>('1h')
  const [chainFilter, setChainFilter] = useState<HighVoltageChainFilter>('ALL')
  const [minLiquidity, setMinLiquidity] = useState<string>('ALL')
  const [riskLevel, setRiskLevel] = useState<HighVoltageRiskFilter>('ALL')
  const [onlyNonex, setOnlyNonex] = useState(false)

  // Map chain filter to API format
  const chainParam = chainFilter === 'ALL' ? 'all' : chainFilter.toLowerCase()
  const minLiquidityUsd = minLiquidity !== 'ALL' 
    ? parseInt(minLiquidity.replace('k', '').replace('+', '')) * 1000 
    : undefined
  const riskFilterParam = riskLevel === 'ALL' ? 'All' : riskLevel

  // Fetch tokens from API
  const { tokens, isLoading } = useHighVoltageScanner({
    chain: chainParam,
    timeframe,
    minLiquidityUsd,
    riskFilter: riskFilterParam,
  })

  const handleTrade = (token: HighVoltageToken) => {
    if (!token.tokenAddress || !token.chainId) return

    // Check if bridge is needed (cross-chain trade)
    if (isBridgeNeeded(userChainId, token.chainId)) {
      const bridgeParams = buildBridgeParamsForMarket(userChainId, token)
      if (bridgeParams) {
        const bridgeUrl = buildBridgeUrl(bridgeParams)
        router.push(bridgeUrl)
        return
      }
    }

    // Same chain - go to trade page
    router.push(`/markets/${token.chainId}/${token.tokenAddress}`)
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

  const getROI = (token: HighVoltageToken) => {
    switch (timeframe) {
      case '5m': return token.roi5m
      case '15m': return token.roi1h ? token.roi1h * 0.25 : undefined
      case '1h': return token.roi1h
      case '4h': return token.roi1h ? token.roi1h * 4 : undefined
      case '24h': return token.roi24h || token.change24h
      default: return token.roi1h
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card variant="surface" className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Timeframe:</label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as HighVoltageTimeframe)}
              className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              <option value="5m">5m</option>
              <option value="15m">15m</option>
              <option value="1h">1h</option>
              <option value="4h">4h</option>
              <option value="24h">24h</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Chain:</label>
            <select
              value={chainFilter}
              onChange={(e) => setChainFilter(e.target.value as HighVoltageChainFilter)}
              className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              <option value="ALL">ALL</option>
              <option value="Ethereum">Ethereum</option>
              <option value="BSC">BSC</option>
              <option value="Solana">Solana</option>
              <option value="Arbitrum">Arbitrum</option>
              <option value="Base">Base</option>
              <option value="Optimism">Optimism</option>
              <option value="Polygon">Polygon</option>
              <option value="zkSync">zkSync</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Min Liquidity:</label>
            <select
              value={minLiquidity}
              onChange={(e) => setMinLiquidity(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              <option value="ALL">ALL</option>
              <option value="5k">5k</option>
              <option value="10k">10k</option>
              <option value="50k">50k</option>
              <option value="100k+">100k+</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Risk Level:</label>
            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value as HighVoltageRiskFilter)}
              className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              <option value="ALL">ALL</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyNonex}
              onChange={(e) => setOnlyNonex(e.target.checked)}
              className="w-4 h-4 rounded border-border-subtle text-accent-primary focus:ring-accent-primary"
            />
            <span className="text-xs font-semibold text-text-muted">Only tradeable on NONEX</span>
          </label>
        </div>
      </Card>

      {/* Scanner Table */}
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
              {isLoading && tokens.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    Loading high voltage tokens...
                  </td>
                </tr>
              ) : tokens.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    No tokens found matching your filters
                  </td>
                </tr>
              ) : (
                tokens.map((token) => {
                  const roi = getROI(token)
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
                      <div className="space-y-0.5">
                        {roi !== undefined && (
                          <div className={`font-bold text-xs ${roi >= 0 ? 'text-success' : 'text-danger'}`}>
                            {roi >= 0 ? '+' : ''}{roi.toFixed(2)}%
                          </div>
                        )}
                        {token.roi1h !== undefined && timeframe !== '1h' && (
                          <div className="text-xs text-text-muted">1h: {token.roi1h >= 0 ? '+' : ''}{token.roi1h.toFixed(2)}%</div>
                        )}
                        {token.roi24h !== undefined && timeframe !== '24h' && (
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


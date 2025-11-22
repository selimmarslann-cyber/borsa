'use client'

// Token Header Component
// Binance/TradingView style header for token detail page

import { Card } from '@/components/ui/Card'

interface TokenHeaderProps {
  symbol: string
  name: string
  chainName: string
  iconUrl?: string
  priceUsd: number | null
  change24hPct: number | null
  volume24hUsd: number | null
  liquidityUsd: number | null
  scores?: {
    momentum: number
    safety: number
    hype: number
    overall: number
  }
}

const CHAIN_BADGES: Record<string, string> = {
  Ethereum: 'ETH',
  BSC: 'BSC',
  Arbitrum: 'ARB',
  'zkSync Era': 'zk',
  Base: 'Base',
  Polygon: 'MATIC',
  Optimism: 'OP',
  Avalanche: 'AVAX',
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-success'
  if (score >= 60) return 'text-text-primary'
  return 'text-danger'
}

function formatVolume(volume: number | null): string {
  if (volume === null || volume === 0) return '-'
  if (volume >= 1000000) return `$${(volume / 1000000).toFixed(1)}M`
  if (volume >= 1000) return `$${(volume / 1000).toFixed(1)}K`
  return `$${volume.toFixed(0)}`
}

function formatPrice(price: number | null): string {
  if (price === null || price === 0) return '-'
  if (price < 0.0001) return `$${price.toExponential(2)}`
  if (price < 1) return `$${price.toFixed(6)}`
  return `$${price.toFixed(2)}`
}

export function TokenHeader({
  symbol,
  name,
  chainName,
  iconUrl,
  priceUsd,
  change24hPct,
  volume24hUsd,
  liquidityUsd,
  scores,
}: TokenHeaderProps) {
  const chainBadge = CHAIN_BADGES[chainName] || chainName

  return (
    <Card variant="surface" className="border-border-subtle p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Token Info */}
        <div className="flex items-center gap-4">
          {iconUrl ? (
            <img
              src={iconUrl}
              alt={symbol}
              className="h-16 w-16 rounded-full border-2 border-border-subtle"
              onError={(e) => {
                ;(e.target as HTMLImageElement).src = `https://via.placeholder.com/64?text=${symbol[0]}`
              }}
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border-subtle bg-bg-surfaceSoft">
              <span className="text-2xl font-bold text-text-secondary">{symbol[0]}</span>
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-text-primary">{symbol}</h1>
              <span className="text-lg text-text-muted">/ USDC</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-text-muted">{name}</span>
              <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold uppercase text-text-secondary bg-bg-surfaceSoft border border-border-subtle">
                {chainBadge}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Price & Change */}
        <div className="flex flex-col items-start lg:items-center">
          <div className="text-3xl font-extrabold text-text-primary">
            {formatPrice(priceUsd)}
          </div>
          {change24hPct !== null && change24hPct !== undefined ? (
            <div
              className={`mt-1 inline-flex items-center gap-1 text-lg font-semibold ${
                change24hPct >= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              {change24hPct >= 0 ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              <span>{change24hPct >= 0 ? '+' : ''}</span>
              <span>{typeof change24hPct === 'number' ? change24hPct.toFixed(2) : '0.00'}%</span>
              <span className="text-sm text-text-muted">(24h)</span>
            </div>
          ) : (
            <span className="mt-1 text-sm text-text-muted">-</span>
          )}
        </div>

        {/* Right: Volume & Liquidity */}
        <div className="flex flex-col gap-4 lg:items-end">
          <div className="flex flex-col gap-2 text-right">
            <div>
              <span className="text-xs text-text-muted">24h Volume: </span>
              <span className="text-sm font-semibold text-text-primary">
                {formatVolume(volume24hUsd)}
              </span>
            </div>
            <div>
              <span className="text-xs text-text-muted">Liquidity: </span>
              <span className="text-sm font-semibold text-text-primary">
                {formatVolume(liquidityUsd)}
              </span>
            </div>
          </div>

          {/* Scores */}
          {scores && (
            <div className="flex gap-3 rounded-lg border border-border-subtle bg-bg-surfaceSoft px-4 py-2">
              <div className="text-center">
                <div className={`text-xs font-semibold ${getScoreColor(scores.momentum)}`}>M</div>
                <div className={`text-sm font-bold ${getScoreColor(scores.momentum)}`}>
                  {scores.momentum}
                </div>
              </div>
              <div className="text-center">
                <div className={`text-xs font-semibold ${getScoreColor(scores.safety)}`}>S</div>
                <div className={`text-sm font-bold ${getScoreColor(scores.safety)}`}>
                  {scores.safety}
                </div>
              </div>
              <div className="text-center">
                <div className={`text-xs font-semibold ${getScoreColor(scores.hype)}`}>H</div>
                <div className={`text-sm font-bold ${getScoreColor(scores.hype)}`}>
                  {scores.hype}
                </div>
              </div>
              <div className="text-center">
                <div className={`text-xs font-semibold ${getScoreColor(scores.overall)}`}>O</div>
                <div className={`text-base font-extrabold ${getScoreColor(scores.overall)}`}>
                  {scores.overall}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}


'use client'

// Token Stats Panel Component
// Statistics grid for token detail page

import { Card } from '@/components/ui/Card'

interface TokenStatsPanelProps {
  marketCapUsd?: number | null
  volume24hUsd?: number | null
  liquidityUsd?: number | null
  listedAt?: string | null
}

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || value === 0) return '-'
  if (value >= 1000000000) return `$${(value / 1000000000).toFixed(2)}B`
  if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`
  if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`
  return `$${value.toFixed(2)}`
}

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return '-'
  }
}

export function TokenStatsPanel({
  marketCapUsd,
  volume24hUsd,
  liquidityUsd,
  listedAt,
}: TokenStatsPanelProps) {
  return (
    <Card variant="surface" className="border-border-subtle">
      <div className="p-6">
        <h2 className="mb-4 text-lg font-bold text-text-primary">Statistics</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Market Cap */}
          <div className="rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Market Cap
            </div>
            <div className="text-xl font-bold text-text-primary">
              {formatNumber(marketCapUsd)}
            </div>
          </div>

          {/* 24h Volume */}
          <div className="rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
              24h Volume
            </div>
            <div className="text-xl font-bold text-text-primary">
              {formatNumber(volume24hUsd)}
            </div>
          </div>

          {/* Liquidity */}
          <div className="rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Liquidity
            </div>
            <div className="text-xl font-bold text-text-primary">
              {formatNumber(liquidityUsd)}
            </div>
          </div>

          {/* Listed At */}
          <div className="rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Listed
            </div>
            <div className="text-xl font-bold text-text-primary">
              {formatDate(listedAt)}
            </div>
          </div>
        </div>

        {/* Info Footer */}
        <div className="mt-6 rounded-lg border border-accent-primary/20 bg-accent-soft/10 p-3">
          <p className="text-center text-xs text-text-muted">
            Discovered by <span className="font-semibold text-accent-primary">NONEX HOT engine</span>
            . Always do your own research.
          </p>
        </div>
      </div>
    </Card>
  )
}


'use client'

// Hot Table Component
// Displays HOT opportunities with M, S, H, O scores

import Link from 'next/link'
import { Card } from '@/components/ui/Card'

export interface HotRow {
  id: string
  symbol: string
  name: string
  chainId: number
  chainName: string
  tokenAddress: string // Token contract address (0x...)
  iconUrl?: string
  priceUsd: number | null
  change24hPct: number | null
  volume24hUsd: number | null
  scores: {
    momentum: number // M
    safety: number // S
    hype: number // H
    overall: number // O
  }
}

interface HotTableProps {
  rows: HotRow[]
  isLoading: boolean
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

export function HotTable({ rows, isLoading }: HotTableProps) {
  if (isLoading) {
    return (
      <Card variant="surface" className="overflow-hidden border-border-subtle">
        <div className="p-8 text-center text-text-muted">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-border-subtle border-t-accent-primary"></div>
          <p className="mt-4 text-sm">Loading hot opportunities...</p>
        </div>
      </Card>
    )
  }

  return (
    <Card variant="surface" className="overflow-hidden border-border-subtle">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-medium bg-bg-surfaceSoft/50 px-6 py-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary">HOT 🔥</h2>
          <p className="mt-1 text-xs text-text-muted">Hot Opportunities</p>
        </div>
        <p className="text-xs text-text-muted">
          Scores are calculated on-chain by NONEX engine. Do your own research.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full">
          <thead className="border-b border-border-medium bg-bg-surfaceSoft/30 sticky top-0 z-10">
            <tr>
              <th className="px-5 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                Token
              </th>
              <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                Price
              </th>
              <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                24h %
              </th>
              <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                Volume
              </th>
              <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                M
              </th>
              <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                S
              </th>
              <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                H
              </th>
              <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                O
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-text-muted">
                  No hot opportunities found
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-border-subtle hover:bg-[#141821] cursor-pointer transition-all duration-150 group"
                >
                  {/* Token */}
                  <td className="px-5 py-4">
                    <Link href={`/markets/${row.chainId}/${row.tokenAddress}`}>
                      <div className="flex items-center gap-3">
                        {row.iconUrl ? (
                          <img
                            src={row.iconUrl}
                            alt={row.symbol}
                            className="h-10 w-10 rounded-full border border-border-subtle group-hover:border-accent-primary/40 transition-colors"
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src = `https://via.placeholder.com/40?text=${row.symbol[0]}`
                            }}
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-bg-surfaceSoft">
                            <span className="text-sm font-bold text-text-secondary">
                              {row.symbol[0]}
                            </span>
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">
                            {row.symbol}
                          </div>
                          <div className="text-xs text-text-muted truncate">{row.name}</div>
                          <div className="mt-0.5">
                            <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase text-text-muted bg-bg-surfaceSoft border border-border-subtle">
                              {CHAIN_BADGES[row.chainName] || row.chainName}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </td>

                  {/* Price */}
                  <td className="px-5 py-4 text-right">
                    <div className="font-semibold text-text-primary">
                      {formatPrice(row.priceUsd)}
                    </div>
                  </td>

                  {/* 24h Change */}
                  <td className="px-5 py-4 text-right">
                    {row.change24hPct !== null ? (
                      <div
                        className={`inline-flex items-center gap-1 font-semibold text-sm ${
                          row.change24hPct >= 0 ? 'text-success' : 'text-danger'
                        }`}
                      >
                        {row.change24hPct >= 0 ? '+' : ''}
                        {row.change24hPct.toFixed(1)}%
                      </div>
                    ) : (
                      <span className="text-text-muted">-</span>
                    )}
                  </td>

                  {/* Volume */}
                  <td className="px-5 py-4 text-right">
                    <div className="font-medium text-text-secondary">
                      {formatVolume(row.volume24hUsd)}
                    </div>
                  </td>

                  {/* Scores */}
                  <td className="px-5 py-4 text-center">
                    <span className={`font-bold ${getScoreColor(row.scores.momentum)}`}>
                      {row.scores.momentum}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className={`font-bold ${getScoreColor(row.scores.safety)}`}>
                      {row.scores.safety}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className={`font-bold ${getScoreColor(row.scores.hype)}`}>
                      {row.scores.hype}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span
                      className={`font-extrabold text-base ${getScoreColor(row.scores.overall)}`}
                    >
                      {row.scores.overall}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}


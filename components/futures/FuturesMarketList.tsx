'use client'

// Futures Market List Component
// Shows available perp markets with price, change, volume, funding

import { useState, useEffect } from 'react'
import type { ChainId } from '@/types/chain'
import type { PerpMarketInfo } from '@/types/perps'
import { Tabs, Tab } from '../ui/Tabs'

interface FuturesMarketListProps {
  chain: ChainId
  selectedMarket: string | null
  onSelectMarket: (symbol: string) => void
  onSelectChain: (chain: ChainId) => void
}

export function FuturesMarketList({
  chain,
  selectedMarket,
  onSelectMarket,
  onSelectChain,
}: FuturesMarketListProps) {
  const [markets, setMarkets] = useState<PerpMarketInfo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMarkets()
  }, [chain])

  const fetchMarkets = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/perps/markets?chain=${chain}`)
      const data = await res.json()

      // Fetch market info for each symbol
      const marketInfos = await Promise.all(
        data.markets.map(async (symbol: string) => {
          const infoRes = await fetch(`/api/perps/markets/${symbol}?chain=${chain}`)
          if (infoRes.ok) {
            return await infoRes.json()
          }
          return null
        })
      )

      setMarkets(marketInfos.filter(Boolean))
    } catch (error) {
      console.error('Error fetching markets:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    if (price === 0) return '-'
    return price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    })
  }

  const formatFunding = (rate: number) => {
    return `${(rate * 100).toFixed(4)}%`
  }

  if (loading) {
    return <div className="p-4 text-center text-text-muted">Loading markets...</div>
  }

  return (
    <div className="flex h-full flex-col">
      {/* Chain Selector */}
      <div className="border-b border-border-subtle p-2">
        <Tabs value={chain} onChange={(v) => onSelectChain(v as ChainId)}>
          <Tab value="arbitrum">Arbitrum</Tab>
          <Tab value="optimism">Optimism</Tab>
          <Tab value="base">Base</Tab>
        </Tabs>
      </div>

      {/* Market List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-bg-surface border-b border-border-subtle">
            <tr>
              <th className="text-left p-2 text-text-muted text-xs">Market</th>
              <th className="text-right p-2 text-text-muted text-xs">Price</th>
              <th className="text-right p-2 text-text-muted text-xs">24h</th>
              <th className="text-right p-2 text-text-muted text-xs">Funding</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((market) => (
              <tr
                key={market.symbol}
                onClick={() => onSelectMarket(market.symbol)}
                className={`cursor-pointer hover:bg-bg-surfaceSoft border-b border-border-subtle ${
                  selectedMarket === market.symbol ? 'bg-bg-surfaceSoft' : ''
                }`}
              >
                <td className="p-2">
                  <div className="font-medium">{market.symbol}</div>
                </td>
                <td className="p-2 text-right text-text-primary">
                  {formatPrice(market.markPrice)}
                </td>
                <td className="p-2 text-right">
                  <span
                    className={
                      (market.fundingRate || 0) >= 0
                        ? 'text-accent-primary'
                        : 'text-danger'
                    }
                  >
                    {formatFunding(market.fundingRate || 0)}
                  </span>
                </td>
                <td className="p-2 text-right text-text-muted text-xs">
                  {formatFunding(market.fundingRate || 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}


'use client'

// Market list component with tabs for gainers/losers/volume/all markets
// Performance optimized with useMemo, useCallback, React.memo

import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import type { MarketWithStats } from '@/types/market'
import { MarketStatsBadge } from './MarketStatsBadge'
import { Tabs, Tab } from './ui/Tabs'
import { Card } from './ui/Card'

type TabType = 'gainers' | 'losers' | 'volume' | 'all'

interface MarketListProps {
  selectedMarket?: string
  onSelectMarket: (symbol: string, marketId?: string) => void
}

// Memoized market row component
const MarketRow = memo(({ 
  market, 
  isSelected, 
  onSelect 
}: { 
  market: MarketWithStats
  isSelected: boolean
  onSelect: () => void 
}) => {
  return (
    <div
      onClick={onSelect}
      className={`
        cursor-pointer px-3 py-2 hover:bg-bg-surfaceSoft transition-colors
        ${isSelected ? 'bg-accent-soft border-l-2 border-accent-primary' : ''}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-text-primary truncate">
            {market.symbol}
          </div>
          <div className="text-xs text-text-muted">
            {market.base_symbol}
          </div>
        </div>
        <MarketStatsBadge stats={market.stats} />
      </div>
    </div>
  )
})

MarketRow.displayName = 'MarketRow'

export function MarketList({ selectedMarket, onSelectMarket }: MarketListProps) {
  const [tab, setTab] = useState<TabType>('all')
  const [markets, setMarkets] = useState<MarketWithStats[]>([])
  const [loading, setLoading] = useState(true)

  // Memoized tab map
  const tabMap = useMemo<Record<TabType, string>>(() => ({
    'all': 'top50',
    'gainers': 'gainers',
    'losers': 'losers',
    'volume': 'top50',
  }), [])

  // Memoized fetch function
  const fetchMarkets = useCallback(async () => {
    try {
      setLoading(true)
      const newTab = tabMap[tab] || 'top50'
      const res = await fetch(`/api/markets/top-50?chain=all&tab=${newTab}`)
      const data = await res.json()
      
      // Map MarketRow[] to MarketWithStats[] format for backward compatibility
      // Also store marketId for chart usage
      const mappedMarkets: MarketWithStats[] = (data.markets || []).map((m: any) => ({
        symbol: m.symbol,
        marketId: m.id, // Store marketId for chart usage
        base_symbol: m.baseSymbol,
        quote_symbol: m.quoteSymbol,
        name: m.name,
        stats: {
          market_symbol: m.symbol,
          base_symbol: m.baseSymbol,
          quote_symbol: m.quoteSymbol,
          last_price: m.price,
          price_change_pct: m.change24h,
          volume_24h_quote: m.volume24h,
          effective_liquidity_usd: m.liquidityUsd,
        },
      }))
      setMarkets(mappedMarkets)
    } catch (error) {
      console.error('Error fetching markets:', error)
    } finally {
      setLoading(false)
    }
  }, [tab, tabMap])

  const getTabLabel = useCallback((t: TabType) => {
    switch (t) {
      case 'gainers':
        return 'Gainers'
      case 'losers':
        return 'Losers'
      case 'volume':
        return '24h Vol'
      case 'all':
        return 'All'
    }
  }, [])

  // Memoized market selection handler
  const handleMarketSelect = useCallback((symbol: string, marketId?: string) => {
    onSelectMarket(symbol, marketId)
  }, [onSelectMarket])

  return (
    <div className="flex flex-col h-full bg-bg-surface">
      {/* Tab Bar - Using new Tabs component with theme tokens */}
      <Tabs activeTab={tab} onChange={setTab}>
        <Tab value="gainers" label={getTabLabel('gainers')} />
        <Tab value="losers" label={getTabLabel('losers')} />
        <Tab value="volume" label={getTabLabel('volume')} />
        <Tab value="all" label={getTabLabel('all')} />
      </Tabs>

      {/* Market List - Binance style: compact rows with theme tokens */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="px-4 py-8 text-center text-xs text-text-muted">
            Loading...
          </div>
        ) : markets.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-text-muted">
            No markets found
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {markets.map((market) => (
              <MarketRow
                key={market.symbol}
                market={market}
                isSelected={selectedMarket === market.symbol}
                onSelect={() => handleMarketSelect(market.symbol, (market as any).marketId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


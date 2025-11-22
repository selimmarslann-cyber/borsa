'use client'

// Main trade page with Binance-style 3-column layout
// Uses TradeLayout component for professional structure

import { useState, useEffect } from 'react'
import { TradeLayout, MarketHeader, ChartPanel, UserTabs, OrderPanel } from '@/components/trade'
import { MarketList } from '@/components/MarketList'
import { MarketChart } from '@/components/MarketChart'
import { OrderForm } from '@/components/OrderForm'
import { Orderbook } from '@/components/Orderbook'
import { TradesList } from '@/components/TradesList'
import { OpenOrders } from '@/components/OpenOrders'
import { OrderHistory } from '@/components/OrderHistory'
import type { MarketStats24h } from '@/types/market'

export default function TradePage() {
  const [selectedMarket, setSelectedMarket] = useState<{ symbol: string; marketId: string } | null>(null)
  const [marketStats, setMarketStats] = useState<MarketStats24h | null>(null)
  const [userTab, setUserTab] = useState<'open-orders' | 'order-history' | 'trade-history'>('open-orders')

  useEffect(() => {
    // Set default market if available
    fetchDefaultMarket()
  }, [])

  useEffect(() => {
    if (selectedMarket) {
      fetchMarketStats()
      // Refresh stats every 5 seconds
      const interval = setInterval(fetchMarketStats, 5000)
      return () => clearInterval(interval)
    }
  }, [selectedMarket])

  const fetchDefaultMarket = async () => {
    try {
      // Use new cached endpoint - Markets list is fully driven by /api/markets/top-50; no static lists
      const res = await fetch('/api/markets/top-50?chain=all&tab=top50')
      const data = await res.json()
      if (data.markets && data.markets.length > 0) {
        const market = data.markets[0]
        setSelectedMarket({
          symbol: market.symbol,
          marketId: market.id, // Use market.id as marketId
        })
      }
    } catch (error) {
      console.error('Error fetching default market:', error)
    }
  }

  const fetchMarketStats = async () => {
    if (!selectedMarket) return
    
    try {
      // Use new cached endpoint - Markets list is fully driven by /api/markets/top-50; no static lists
      const res = await fetch(`/api/markets/top-50?chain=all&tab=top50`)
      const data = await res.json()
      const market = data.markets?.find((m: any) => m.symbol === selectedMarket.symbol)
      if (market) {
        // Map MarketRow to MarketStats24h format for backward compatibility
        setMarketStats({
          market_symbol: market.symbol,
          base_symbol: market.baseSymbol,
          quote_symbol: market.quoteSymbol,
          last_price: market.price,
          price_change_pct: market.change24h,
          volume_24h_quote: market.volume24h,
          effective_liquidity_usd: market.liquidityUsd,
        } as any)
      }
    } catch (error) {
      console.error('Error fetching market stats:', error)
    }
  }

  const handleSelectMarket = (symbol: string, marketId?: string) => {
    // Try to find marketId from markets data, or construct from symbol
    if (marketId) {
      setSelectedMarket({ symbol, marketId })
    } else {
      // Fallback: construct marketId from symbol (temporary until MarketList provides marketId)
      setSelectedMarket({ symbol, marketId: `unknown:${symbol}` })
    }
  }

  if (!selectedMarket) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-text-muted">Loading...</div>
      </div>
    )
  }

  // Render user tab content based on active tab
  const renderUserTabContent = () => {
    switch (userTab) {
      case 'open-orders':
        return <OpenOrders marketSymbol={selectedMarket?.symbol || ''} />
      case 'order-history':
        return <OrderHistory marketSymbol={selectedMarket?.symbol || ''} limit={50} />
      case 'trade-history':
        return (
          <div className="p-6 text-center">
            <div className="text-sm text-text-muted">
              Trade history shows all executed trades for your orders
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <TradeLayout
      leftPanel={
        <MarketList
          selectedMarket={selectedMarket?.symbol || ''}
          onSelectMarket={handleSelectMarket}
        />
      }
      centerPanel={
        <>
          {/* Market Header */}
          <MarketHeader symbol={selectedMarket?.symbol || ''} stats={marketStats || undefined} />

          {/* Chart Panel */}
          <ChartPanel symbol={selectedMarket.symbol}>
            <MarketChart marketId={selectedMarket.marketId} interval="1m" height={500} />
          </ChartPanel>

          {/* User Tabs */}
          <UserTabs activeTab={userTab} onChange={setUserTab}>
            {renderUserTabContent()}
          </UserTabs>
        </>
      }
      rightPanel={
        <OrderPanel
          orderForm={
            <OrderForm
              symbol={selectedMarket?.symbol || ''}
              marketStats={marketStats || undefined}
            />
          }
          orderbook={<Orderbook symbol={selectedMarket?.symbol || ''} />}
          recentTrades={<TradesList symbol={selectedMarket?.symbol || ''} limit={20} />}
        />
      }
    />
  )
}


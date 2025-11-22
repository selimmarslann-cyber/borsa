// OrderBook Component
// Professional orderbook with depth visualization
// Matches Binance/OKX UX patterns

'use client'

import { useOrderbook } from '@/hooks/useOrderbook'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useMemo } from 'react'

interface OrderBookProps {
  symbol: string | null
  quoteSymbol?: string
  maxLevels?: number
  onPriceClick?: (price: number) => void
}

interface OrderbookEntry {
  price: number
  amount: number
  total: number
}

/**
 * OrderBook Component
 * 
 * Displays orderbook with:
 * - Two-column layout (bids left, asks right) OR stacked (asks top, bids bottom)
 * - Depth bars showing cumulative size
 * - Visual depth with background gradient
 * - Click price to set in trade form
 * 
 * Binance Pattern: Stacked layout with asks on top, bids on bottom, spread in middle
 */
export function OrderBook({
  symbol,
  quoteSymbol = 'USDT',
  maxLevels = 20,
  onPriceClick,
}: OrderBookProps) {
  const { bids, asks, lastPrice, isLoading, isError, error, refetch } = useOrderbook({
    symbol,
    limit: maxLevels * 2, // Fetch more to allow filtering
    enabled: !!symbol,
  })

  // Calculate max depth for visualization
  const maxDepth = useMemo(() => {
    const bidMax = bids.length > 0 ? Math.max(...bids.map((b) => b.total)) : 0
    const askMax = asks.length > 0 ? Math.max(...asks.map((a) => a.total)) : 0
    return Math.max(bidMax, askMax, 1)
  }, [bids, asks])

  // Format helpers
  const formatPrice = (price: number): string => {
    if (price < 0.0001) return price.toExponential(2)
    if (price < 1) return price.toFixed(6)
    return price.toFixed(2)
  }

  const formatAmount = (amount: number): string => {
    if (amount < 0.0001) return amount.toExponential(2)
    if (amount < 1) return amount.toFixed(6)
    return amount.toFixed(4)
  }

  const formatValue = (value: number): string => {
    if (value < 0.01) return value.toFixed(4)
    if (value < 1000) return value.toFixed(2)
    return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }

  // Render orderbook level
  const renderLevel = (
    entry: OrderbookEntry,
    isAsk: boolean,
    index: number
  ) => {
    const depthPercent = (entry.total / maxDepth) * 100
    const depthOpacity = Math.min(depthPercent / 100 * 0.2 + 0.05, 0.25)

    return (
      <div
        key={`${entry.price}-${index}`}
        className="relative flex items-center text-xs group cursor-pointer hover:bg-bg-surfaceSoft/30 transition-colors"
        onClick={() => onPriceClick?.(entry.price)}
      >
        {/* Depth bar - Binance style gradient */}
        <div
          className={`absolute inset-0 transition-all duration-200 ${
            isAsk ? 'bg-danger' : 'bg-success'
          }`}
          style={{
            width: `${depthPercent}%`,
            opacity: depthOpacity,
          }}
        />
        {/* Content */}
        <div className="relative flex w-full items-center justify-between px-2 py-1.5">
          <div
            className={`flex-1 text-left font-medium ${
              isAsk ? 'text-danger' : 'text-success'
            }`}
          >
            {formatPrice(entry.price)}
          </div>
          <div className="flex-1 text-center text-text-primary font-medium">
            {formatAmount(entry.amount)}
          </div>
          <div className="flex-1 text-right text-text-muted text-[10px]">
            {formatValue(entry.price * entry.amount)}
          </div>
        </div>
      </div>
    )
  }

  if (isLoading && bids.length === 0 && asks.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-text-muted">Loading orderbook...</div>
      </div>
    )
  }

  const spread =
    asks.length > 0 && bids.length > 0
      ? ((asks[0].price - bids[0].price) / bids[0].price) * 100
      : 0

  return (
    <div className="overflow-hidden">
      {/* Error Banner */}
      {isError && error && (
        <div className="px-2 py-2">
          <ErrorBanner
            error={error}
            onRetry={refetch}
            message="Failed to load orderbook. Showing cached data."
          />
        </div>
      )}

      {/* Header */}
      <div className="px-2 py-2 border-b border-border-medium bg-bg-surfaceSoft/30">
        <div className="flex items-center justify-between text-[10px] font-bold text-text-muted uppercase tracking-wider">
          <div className="flex-1 text-left">Price ({quoteSymbol})</div>
          <div className="flex-1 text-center">Amount</div>
          <div className="flex-1 text-right">Total</div>
        </div>
      </div>

      <div className="flex flex-col max-h-[400px] overflow-y-auto scrollbar-thin">
        {/* Asks (Sell orders - above current price) */}
        <div>
          {asks.slice(0, maxLevels).map((ask, index) =>
            renderLevel(ask, true, index)
          )}
        </div>

        {/* Spread indicator - Binance style */}
        {asks.length > 0 && bids.length > 0 && (
          <div className="px-2 py-2 border-y-2 border-border-subtle bg-bg-surfaceSoft/70 text-center">
            <div className="text-[10px] text-text-muted mb-0.5">
              Spread: <span className="text-text-primary font-medium">
                {spread.toFixed(4)}%
              </span>
            </div>
            <div className="text-sm font-bold text-text-primary">
              {formatPrice(lastPrice || bids[0].price)}
            </div>
          </div>
        )}

        {/* Bids (Buy orders - below current price) */}
        <div>
          {bids
            .slice(0, maxLevels)
            .reverse()
            .map((bid, index) => renderLevel(bid, false, index))}
        </div>
      </div>
    </div>
  )
}


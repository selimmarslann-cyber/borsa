// RecentTrades Component
// Professional recent trades list with color-coding
// Matches Binance/OKX UX patterns

'use client'

import { useTrades } from '@/hooks/useTrades'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { formatDistanceToNow } from 'date-fns'

interface RecentTradesProps {
  symbol: string | null
  limit?: number
}

/**
 * RecentTrades Component
 * 
 * Displays recent trades with:
 * - Time, price, amount, side
 * - Color-coded by side (green for buys, red for sells)
 * - Compact layout matching Binance
 * 
 * Binance Pattern: Compact rows with colored prices, newest first
 */
export function RecentTrades({
  symbol,
  limit = 50,
}: RecentTradesProps) {
  const { trades, isLoading, isError, error, refetch } = useTrades({
    symbol,
    limit,
    enabled: !!symbol,
  })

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

  const formatTime = (timestamp: string): string => {
    try {
      const date = new Date(timestamp)
      const now = new Date()
      const diffMs = now.getTime() - date.getTime()
      
      if (diffMs < 60000) {
        // Less than 1 minute
        return `${Math.floor(diffMs / 1000)}s ago`
      }
      
      return formatDistanceToNow(date, { addSuffix: true })
        .replace('about ', '')
        .replace('less than a minute', 'just now')
    } catch {
      return '--'
    }
  }

  if (isLoading && trades.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-text-muted">Loading trades...</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      {/* Error Banner */}
      {isError && error && (
        <div className="px-2 py-2">
          <ErrorBanner
            error={error}
            onRetry={refetch}
            message="Failed to load trades. Showing cached data."
          />
        </div>
      )}

      {/* Header */}
      <div className="px-2 py-2 border-b border-border-medium bg-bg-surfaceSoft/30">
        <div className="flex items-center justify-between text-[10px] font-bold text-text-muted uppercase tracking-wider">
          <div className="flex-1 text-left">Price</div>
          <div className="flex-1 text-center">Amount</div>
          <div className="flex-1 text-right">Time</div>
        </div>
      </div>

      {/* Trades List */}
      <div className="max-h-[300px] overflow-y-auto scrollbar-thin">
        {trades.length === 0 ? (
          <div className="px-2 py-6 text-center text-[10px] text-text-muted">
            No trades yet
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="px-2 py-1.5 hover:bg-bg-surfaceSoft/30 transition-colors duration-150"
              >
                <div className="flex items-center justify-between text-[10px] sm:text-xs">
                  <div
                    className={`flex-1 font-medium ${
                      trade.side === 'buy' ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {formatPrice(trade.price)}
                  </div>
                  <div className="flex-1 text-center text-text-primary font-medium">
                    {formatAmount(trade.quantity)}
                  </div>
                  <div className="flex-1 text-right text-text-muted">
                    {formatTime(trade.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


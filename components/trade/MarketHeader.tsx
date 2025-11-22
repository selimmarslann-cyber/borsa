// Market header component - displays market symbol, price, and 24h stats
// Binance-style professional header

import { MarketStatsBadge } from '@/components/MarketStatsBadge'
import type { MarketStats24h } from '@/types/market'

interface MarketHeaderProps {
  symbol: string
  stats?: MarketStats24h
}

export function MarketHeader({ symbol, stats }: MarketHeaderProps) {
  return (
    <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
      {/* Left: Symbol + Price Badge */}
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-text-primary">{symbol}</h1>
        {stats && (
          <MarketStatsBadge
            price={stats.last_price}
            changePct={stats.price_change_pct}
          />
        )}
      </div>

      {/* Right: 24h Stats */}
      {stats && (
        <div className="flex items-center gap-6 text-xs">
          <div className="flex flex-col items-end">
            <span className="text-text-muted">24h High</span>
            <span className="text-text-primary font-semibold">
              ${stats.high_24h.toFixed(8)}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-text-muted">24h Low</span>
            <span className="text-text-primary font-semibold">
              ${stats.low_24h.toFixed(8)}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-text-muted">24h Volume</span>
            <span className="text-text-primary font-semibold">
              {stats.volume_24h_quote.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}{' '}
              USDT
            </span>
          </div>
        </div>
      )}
    </div>
  )
}


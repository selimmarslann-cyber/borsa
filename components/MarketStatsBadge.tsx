// Market stats badge - Binance style: clean price display with colored change %

interface MarketStatsBadgeProps {
  price: number
  changePct: number
  className?: string
}

export function MarketStatsBadge({
  price,
  changePct,
  className = '',
}: MarketStatsBadgeProps) {
  const isPositive = changePct >= 0
  const changeColor = isPositive ? 'text-accent-primary' : 'text-danger'

  // Format price - Binance style: compact but readable
  const formattedPrice = price >= 1
    ? price.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : price.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 8,
      })

  return (
    <div className={`flex flex-col items-end gap-0.5 ${className}`}>
      <div className="text-sm font-semibold text-text-primary leading-tight">
        {formattedPrice}
      </div>
      <div className={`text-xs font-medium leading-tight ${changeColor}`}>
        {isPositive ? '+' : ''}
        {changePct.toFixed(2)}%
      </div>
    </div>
  )
}


// Chart panel component - placeholder for TradingView-style chart
// Binance-style chart container with header

interface ChartPanelProps {
  symbol: string
  height?: number
  children?: React.ReactNode
}

export function ChartPanel({ symbol, height = 500, children }: ChartPanelProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Chart Container */}
      <div className="flex-1 min-h-0 bg-bg-surface rounded-lg overflow-hidden border border-border-subtle">
        {children || (
          <div className="flex items-center justify-center h-full text-text-muted">
            <div className="text-center">
              <div className="text-lg font-medium mb-2">Chart Placeholder</div>
              <div className="text-sm">{symbol} - TradingView chart will be rendered here</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


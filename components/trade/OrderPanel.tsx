// Order panel wrapper - contains order form, orderbook, and recent trades
// Right column component container

interface OrderPanelProps {
  orderForm: React.ReactNode
  orderbook: React.ReactNode
  recentTrades: React.ReactNode
}

export function OrderPanel({ orderForm, orderbook, recentTrades }: OrderPanelProps) {
  return (
    <>
      {/* Order Form */}
      {orderForm}

      {/* Orderbook */}
      <div className="flex-1 min-h-0 flex flex-col">
        {orderbook}
      </div>

      {/* Recent Trades */}
      {recentTrades}
    </>
  )
}


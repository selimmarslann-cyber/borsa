// Open Orders component - displays user's open and partially filled orders

'use client'

import { useState, useEffect } from 'react'
import type { Order } from '@/types/exchange'

interface OpenOrdersProps {
  marketSymbol?: string
}

export function OpenOrders({ marketSymbol }: OpenOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOpenOrders()
    // Refresh every 3 seconds
    const interval = setInterval(fetchOpenOrders, 3000)
    return () => clearInterval(interval)
  }, [marketSymbol])

  const fetchOpenOrders = async () => {
    try {
      const params = marketSymbol ? `?marketSymbol=${encodeURIComponent(marketSymbol)}` : ''
      const res = await fetch(`/api/orders/open${params}`, {
        headers: {
          'x-user-id': 'demo-user-1', // TODO: Replace with actual auth
        },
      })

      if (!res.ok) {
        throw new Error('Failed to fetch open orders')
      }

      const data = await res.json()
      setOrders(data.orders || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching open orders:', err)
      setError('Failed to load open orders')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: {
          'x-user-id': 'demo-user-1', // TODO: Replace with actual auth
        },
      })

      if (!res.ok) {
        throw new Error('Failed to cancel order')
      }

      // Refresh orders
      fetchOpenOrders()
    } catch (err) {
      console.error('Error canceling order:', err)
      alert('Failed to cancel order')
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="text-sm text-text-muted">Loading orders...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="text-sm text-danger">{error}</div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-sm text-text-muted">No open orders</div>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="border-b border-border-subtle">
          <tr className="text-text-muted">
            <th className="px-4 py-2 text-left">Time</th>
            <th className="px-4 py-2 text-left">Symbol</th>
            <th className="px-4 py-2 text-left">Type</th>
            <th className="px-4 py-2 text-right">Side</th>
            <th className="px-4 py-2 text-right">Price</th>
            <th className="px-4 py-2 text-right">Amount</th>
            <th className="px-4 py-2 text-right">Filled</th>
            <th className="px-4 py-2 text-right">Total</th>
            <th className="px-4 py-2 text-right">Status</th>
            <th className="px-4 py-2 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {orders.map((order) => {
            const orderPrice = order.price || order.price
            const filledPct = order.quantity > 0 ? (order.filled_quantity / order.quantity) * 100 : 0
            const total = orderPrice ? orderPrice * order.quantity : 0

            return (
              <tr key={order.id} className="hover:bg-bg-surfaceSoft transition-colors">
                <td className="px-4 py-2 text-text-muted">
                  {new Date(order.created_at).toLocaleTimeString()}
                </td>
                <td className="px-4 py-2 text-text-primary font-medium">
                  {order.market_symbol}
                </td>
                <td className="px-4 py-2 text-text-muted">
                  {order.type.toUpperCase()}
                </td>
                <td
                  className={`px-4 py-2 text-right font-medium ${
                    order.side === 'buy' ? 'text-accent-primary' : 'text-danger'
                  }`}
                >
                  {order.side.toUpperCase()}
                </td>
                <td className="px-4 py-2 text-right text-text-primary">
                  {orderPrice ? orderPrice.toFixed(8) : 'Market'}
                </td>
                <td className="px-4 py-2 text-right text-text-primary">
                  {order.quantity.toFixed(8)}
                </td>
                <td className="px-4 py-2 text-right text-text-muted">
                  {order.filled_quantity.toFixed(8)} ({filledPct.toFixed(1)}%)
                </td>
                <td className="px-4 py-2 text-right text-text-primary">
                  {total.toFixed(8)} USDT
                </td>
                <td className="px-4 py-2 text-right">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.status === 'filled'
                        ? 'bg-accent-soft text-accent-primary'
                        : order.status === 'partially_filled'
                        ? 'bg-accent-soft/50 text-accent-primary'
                        : 'bg-bg-surfaceSoft text-text-muted'
                    }`}
                  >
                    {order.status.replace('_', ' ').toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  {order.status !== 'filled' && order.status !== 'canceled' && (
                    <button
                      onClick={() => handleCancel(order.id)}
                      className="px-2 py-1 text-xs text-danger hover:bg-danger-soft rounded transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}


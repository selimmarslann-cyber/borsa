// Order History component - displays user's filled and canceled orders

'use client'

import { useState, useEffect } from 'react'
import type { Order } from '@/types/exchange'

interface OrderHistoryProps {
  marketSymbol?: string
  limit?: number
}

export function OrderHistory({ marketSymbol, limit = 50 }: OrderHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOrderHistory()
  }, [marketSymbol, limit])

  const fetchOrderHistory = async () => {
    try {
      const params = new URLSearchParams()
      if (marketSymbol) params.append('marketSymbol', marketSymbol)
      params.append('limit', limit.toString())

      const res = await fetch(`/api/orders/history?${params.toString()}`, {
        headers: {
          'x-user-id': 'demo-user-1', // TODO: Replace with actual auth
        },
      })

      if (!res.ok) {
        throw new Error('Failed to fetch order history')
      }

      const data = await res.json()
      setOrders(data.orders || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching order history:', err)
      setError('Failed to load order history')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="text-sm text-text-muted">Loading order history...</div>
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
        <div className="text-sm text-text-muted">No order history</div>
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
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {orders.map((order) => {
            const orderPrice = order.price || order.price
            const total = orderPrice ? orderPrice * order.filled_quantity : 0

            return (
              <tr key={order.id} className="hover:bg-bg-surfaceSoft transition-colors">
                <td className="px-4 py-2 text-text-muted">
                  {order.executed_at
                    ? new Date(order.executed_at).toLocaleString()
                    : new Date(order.created_at).toLocaleString()}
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
                  {order.filled_quantity.toFixed(8)}
                </td>
                <td className="px-4 py-2 text-right text-text-primary">
                  {total.toFixed(8)} USDT
                </td>
                <td className="px-4 py-2 text-right">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.status === 'filled'
                        ? 'bg-accent-soft text-accent-primary'
                        : 'bg-bg-surfaceSoft text-text-muted'
                    }`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}


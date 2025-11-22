'use client'

// Orderbook component displaying bids and asks

import { useState, useEffect } from 'react'
import type { Orderbook, OrderbookEntry } from '@/types/market'

interface OrderbookProps {
  symbol: string
  maxLevels?: number
}

export function Orderbook({ symbol, maxLevels = 20 }: OrderbookProps) {
  const [orderbook, setOrderbook] = useState<Orderbook>({ bids: [], asks: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initial fetch
    fetchOrderbook()

    let ws: WebSocket | null = null
    let pollingInterval: NodeJS.Timeout | null = null

    // Try WebSocket first
    try {
      ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws')
      
      ws.onopen = () => {
        console.log('Orderbook WebSocket connected')
        // Subscribe to orderbook updates
        ws?.send(JSON.stringify({
          type: 'subscribe',
          topic: `market.orderbook.${symbol}`,
        }))
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          
          if (message.type === 'orderbook_snapshot' && message.symbol === symbol) {
            // Apply snapshot
            setOrderbook({
              bids: message.data.bids.map(([p, a]: [number, number]) => ({ price: p, amount: a })),
              asks: message.data.asks.map(([p, a]: [number, number]) => ({ price: p, amount: a })),
            })
            setLoading(false)
          } else if (message.type === 'orderbook_update' && message.symbol === symbol) {
            // Apply incremental update
            setOrderbook((prev) => {
              const newBids = new Map(prev.bids.map((b) => [b.price, b.amount]))
              const newAsks = new Map(prev.asks.map((a) => [a.price, a.amount]))

              // Apply bid updates
              for (const [price, amount] of message.data.bids || []) {
                if (amount <= 0) {
                  newBids.delete(price)
                } else {
                  newBids.set(price, amount)
                }
              }

              // Apply ask updates
              for (const [price, amount] of message.data.asks || []) {
                if (amount <= 0) {
                  newAsks.delete(price)
                } else {
                  newAsks.set(price, amount)
                }
              }

              return {
                bids: Array.from(newBids.entries())
                  .map(([price, amount]) => ({ price, amount }))
                  .sort((a, b) => b.price - a.price),
                asks: Array.from(newAsks.entries())
                  .map(([price, amount]) => ({ price, amount }))
                  .sort((a, b) => a.price - b.price),
              }
            })
          }
        } catch (err) {
          console.error('Error processing WebSocket message:', err)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error, falling back to polling:', error)
        // Fallback to polling
        pollingInterval = setInterval(fetchOrderbook, 2000)
      }

      ws.onclose = () => {
        console.log('WebSocket closed, falling back to polling')
        // Fallback to polling
        pollingInterval = setInterval(fetchOrderbook, 2000)
      }
    } catch (err) {
      console.error('Failed to create WebSocket, using polling:', err)
      // Fallback to polling
      pollingInterval = setInterval(fetchOrderbook, 2000)
    }

    // Always have polling as backup (every 3 seconds)
    const backupPolling = setInterval(fetchOrderbook, 3000)

    return () => {
      if (ws) {
        ws.close()
      }
      if (pollingInterval) {
        clearInterval(pollingInterval)
      }
      clearInterval(backupPolling)
    }
  }, [symbol])

  const fetchOrderbook = async () => {
    try {
      const encodedSymbol = encodeURIComponent(symbol)
      const res = await fetch(`/api/markets/${encodedSymbol}/orderbook`)
      const data = await res.json()
      setOrderbook(data)
    } catch (error) {
      console.error('Error fetching orderbook:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    })
  }

  const formatAmount = (amount: number) => {
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    })
  }

  const formatValue = (value: number) => {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  const renderLevel = (entry: OrderbookEntry & { total?: number }, isAsk: boolean, index: number) => {
    const depth = entry.total || 0
    const maxDepth = isAsk
      ? Math.max(...orderbook.asks.map((a) => a.total || 0), 1)
      : Math.max(...orderbook.bids.map((b) => b.total || 0), 1)
    const depthPercent = maxDepth > 0 ? (depth / maxDepth) * 100 : 0

    // Binance style: depth bar with opacity gradient
    const depthOpacity = Math.min(depthPercent / 100 * 0.15 + 0.05, 0.2)

    return (
      <div
        key={`${entry.price}-${entry.amount}-${index}`}
        className="relative flex items-center text-xs group cursor-pointer"
      >
        {/* Depth bar - Binance style: smooth gradient with opacity */}
        <div
          className={`absolute inset-0 transition-all duration-200 ${
            isAsk ? 'bg-danger' : 'bg-accent-primary'
          }`}
          style={{
            width: `${depthPercent}%`,
            opacity: depthOpacity,
          }}
        />
        {/* Content - Binance style: compact with hover highlight */}
        <div className="relative flex w-full items-center justify-between px-4 py-2 transition-colors group-hover:bg-bg-surfaceSoft/30">
          <div className={`flex-1 text-left font-medium ${
            isAsk ? 'text-danger' : 'text-accent-primary'
          }`}>
            {formatPrice(entry.price)}
          </div>
          <div className="flex-1 text-center text-text-primary font-medium">
            {formatAmount(entry.amount)}
          </div>
          <div className="flex-1 text-right text-text-muted">
            {formatValue(entry.price * entry.amount)}
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-bg-surface rounded-lg p-4">
        <div className="text-center text-text-muted">Loading orderbook...</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      {/* Header - Premium Binance style */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-border-medium bg-bg-surfaceSoft/30">
        <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-text-muted uppercase tracking-wider">
          <div className="flex-1 text-left">Price (USDT)</div>
          <div className="flex-1 text-center">Amount</div>
          <div className="flex-1 text-right">Total</div>
        </div>
      </div>

      <div className="flex flex-col max-h-[350px] overflow-y-auto scrollbar-thin">
        {/* Asks (Sell orders - above current price) - Binance style: red on top */}
        <div>
          {orderbook.asks.slice(0, maxLevels).map((ask, index) => renderLevel(ask, true, index))}
        </div>

        {/* Spread indicator - Binance style: prominent separator */}
        {orderbook.bids.length > 0 && orderbook.asks.length > 0 && (
          <div className="px-3 sm:px-4 py-2 sm:py-3 border-y-2 border-border-subtle bg-bg-surfaceSoft/70 text-center">
            <div className="text-[10px] sm:text-xs text-text-muted mb-1">
              Spread: <span className="text-text-primary font-medium">
                {((orderbook.asks[0].price - orderbook.bids[0].price) / orderbook.bids[0].price * 100).toFixed(4)}%
              </span>
            </div>
            <div className="text-sm sm:text-base font-bold text-text-primary">
              {formatPrice(orderbook.bids[0].price)}
            </div>
          </div>
        )}

        {/* Bids (Buy orders - below current price) - Binance style: green on bottom */}
        <div>
          {orderbook.bids
            .slice(0, maxLevels)
            .reverse()
            .map((bid, index) => renderLevel(bid, false, index))}
        </div>
      </div>
    </div>
  )
}


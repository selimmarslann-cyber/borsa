'use client'

// Recent trades list component

import { useState, useEffect } from 'react'
import type { Trade } from '@/types/market'

interface TradesListProps {
  symbol: string
  limit?: number
}

export function TradesList({ symbol, limit = 20 }: TradesListProps) {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initial fetch
    fetchTrades()

    let ws: WebSocket | null = null
    let pollingInterval: NodeJS.Timeout | null = null

    // Try WebSocket first
    try {
      ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws')
      
      ws.onopen = () => {
        console.log('Trades WebSocket connected')
        // Subscribe to trade updates
        ws?.send(JSON.stringify({
          type: 'subscribe',
          topic: `market.trades.${symbol}`,
        }))
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          
          if (message.type === 'trade' && message.symbol === symbol) {
            // Add new trade to the beginning of the list
            const newTrade: Trade = {
              id: message.data.id || `trade-${Date.now()}`,
              market_id: '',
              market_symbol: symbol,
              price: message.data.price,
              quantity: message.data.quantity,
              side: message.data.side,
              timestamp: new Date(message.data.executedAt || Date.now()),
              executed_at: new Date(message.data.executedAt || Date.now()),
            }

            setTrades((prev) => {
              const updated = [newTrade, ...prev]
              // Keep only last N trades
              return updated.slice(0, limit)
            })
            setLoading(false)
          }
        } catch (err) {
          console.error('Error processing WebSocket message:', err)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error, falling back to polling:', error)
        // Fallback to polling
        pollingInterval = setInterval(fetchTrades, 2000)
      }

      ws.onclose = () => {
        console.log('WebSocket closed, falling back to polling')
        // Fallback to polling
        pollingInterval = setInterval(fetchTrades, 2000)
      }
    } catch (err) {
      console.error('Failed to create WebSocket, using polling:', err)
      // Fallback to polling
      pollingInterval = setInterval(fetchTrades, 2000)
    }

    // Always have polling as backup (every 3 seconds)
    const backupPolling = setInterval(fetchTrades, 3000)

    return () => {
      if (ws) {
        ws.close()
      }
      if (pollingInterval) {
        clearInterval(pollingInterval)
      }
      clearInterval(backupPolling)
    }
  }, [symbol, limit])

  const fetchTrades = async () => {
    try {
      const encodedSymbol = encodeURIComponent(symbol)
      const res = await fetch(`/api/markets/${encodedSymbol}/trades?limit=${limit}`)
      const data = await res.json()
      setTrades(data || [])
    } catch (error) {
      console.error('Error fetching trades:', error)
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

  const formatTime = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="bg-bg-surface rounded-lg p-4">
        <div className="text-center text-text-muted text-sm">Loading trades...</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden">
      {/* Header - Premium Binance style */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-border-medium bg-bg-surfaceSoft/30">
        <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-text-muted uppercase tracking-wider">
          <div className="flex-1 text-left">Price</div>
          <div className="flex-1 text-center">Amount</div>
          <div className="flex-1 text-right">Time</div>
        </div>
      </div>

      {/* Trades List - Premium Binance style: compact rows with colored prices */}
      <div className="max-h-[300px] overflow-y-auto scrollbar-thin">
        {trades.length === 0 ? (
          <div className="px-3 sm:px-4 py-6 text-center text-[10px] sm:text-xs text-text-muted">No trades yet</div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="px-3 sm:px-4 py-1.5 sm:py-2 hover:bg-bg-surfaceSoft/30 transition-colors duration-150 cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[10px] sm:text-xs">
                  <div className={`flex-1 font-medium ${
                    trade.side === 'buy' ? 'text-accent-primary' : 'text-danger'
                  }`}>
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


// Chart Data Hook
// Real-time chart data with WebSocket + polling fallback

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useWebSocket } from './useWebSocket'
import type { Candle } from '@/components/markets/token'

interface UseChartDataOptions {
  chainId: number
  tokenAddress: string
  symbol: string
  timeframe: string
  limit?: number
  enableWebSocket?: boolean
  pollingInterval?: number
}

export function useChartData({
  chainId,
  tokenAddress,
  symbol,
  timeframe,
  limit = 100,
  enableWebSocket = true,
  pollingInterval = 5000, // 5 seconds
}: UseChartDataOptions) {
  const [candles, setCandles] = useState<Candle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastUpdateRef = useRef<number>(0)

  const { connected, subscribe, unsubscribe } = useWebSocket({
    autoConnect: enableWebSocket,
  })

  // Fetch candles from API
  const fetchCandles = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/markets/candles?chainId=${chainId}&tokenAddress=${tokenAddress}&timeframe=${timeframe}&limit=${limit}`
      )
      
      if (!res.ok) {
        throw new Error('Failed to fetch candles')
      }
      
      const data = await res.json()
      const newCandles = data.candles || []
      
      setCandles(newCandles)
      setError(null)
      lastUpdateRef.current = Date.now()
    } catch (err) {
      console.error('Error fetching candles:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch candles')
    } finally {
      setLoading(false)
    }
  }, [chainId, tokenAddress, timeframe, limit])

  // Initial fetch (only if we have valid params)
  useEffect(() => {
    if (chainId && tokenAddress && symbol && symbol !== 'TOKEN') {
      setLoading(true)
      fetchCandles()
    } else {
      // Reset candles if params are invalid
      setCandles([])
      setLoading(false)
    }
  }, [fetchCandles, chainId, tokenAddress, symbol])

  // WebSocket subscription for real-time updates
  useEffect(() => {
    if (!chainId || !tokenAddress || symbol === 'TOKEN' || !enableWebSocket) {
      return // Don't subscribe if params are invalid
    }

    if (connected) {
      const topic = `market.kline.${symbol}.${timeframe}` as const

      // Subscribe to kline updates
      subscribe(topic, (message) => {
        if (message.type === 'kline' && message.data) {
          const kline = message.data
          
          // Update or add new candle
          setCandles((prev) => {
            // Don't update if we don't have initial data yet
            if (prev.length === 0) {
              return prev
            }

            const updated = [...prev]
            const existingIndex = updated.findIndex((c) => c.t === kline.t)
            
            if (existingIndex >= 0) {
              // Update existing candle
              updated[existingIndex] = {
                t: kline.t,
                o: kline.o,
                h: kline.h,
                l: kline.l,
                c: kline.c,
                v: kline.v,
              }
            } else {
              // Add new candle (should be at the end for latest)
              updated.push({
                t: kline.t,
                o: kline.o,
                h: kline.h,
                l: kline.l,
                c: kline.c,
                v: kline.v,
              })
              // Keep only last N candles
              if (updated.length > limit) {
                updated.shift()
              }
            }
            
            // Sort by timestamp
            return updated.sort((a, b) => a.t - b.t)
          })
        }
      })

      return () => {
        unsubscribe(topic)
      }
    }
  }, [connected, enableWebSocket, symbol, timeframe, limit, subscribe, unsubscribe, chainId, tokenAddress])

  // Polling fallback (if WebSocket fails or is disabled)
  useEffect(() => {
    if (!chainId || !tokenAddress || symbol === 'TOKEN') {
      return
    }

    // Clear any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }

    // Start polling if WebSocket is disabled or not connected
    if (!enableWebSocket || !connected) {
      pollingIntervalRef.current = setInterval(() => {
        fetchCandles()
      }, pollingInterval)

      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
          pollingIntervalRef.current = null
        }
      }
    }
  }, [enableWebSocket, connected, fetchCandles, pollingInterval, chainId, tokenAddress, symbol])

  return {
    candles,
    loading,
    error,
    connected,
    lastUpdate: lastUpdateRef.current,
  }
}


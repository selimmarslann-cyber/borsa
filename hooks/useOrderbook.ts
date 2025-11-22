// useOrderbook Hook
// React Query hook for fetching orderbook data with polling

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'

// Note: ErrorBanner should be used in the component that consumes this hook
// This hook returns error state for the component to handle

interface OrderbookEntry {
  price: number
  amount: number
  total: number
}

interface OrderbookResponse {
  symbol: string
  bids: OrderbookEntry[]
  asks: OrderbookEntry[]
  lastPrice: number
  timestamp: number
  simulated?: boolean
}

interface UseOrderbookOptions {
  symbol: string | null
  limit?: number
  enabled?: boolean
}

interface UseOrderbookResult {
  bids: OrderbookEntry[]
  asks: OrderbookEntry[]
  lastPrice: number
  isLoading: boolean
  isError: boolean
  error: Error | null
  refetch: () => void
}

/**
 * useOrderbook Hook
 * 
 * Fetches orderbook data from /api/markets/orderbook
 * Uses React Query for polling and caching
 * 
 * Features:
 * - 2.5s polling interval for real-time feel
 * - keepPreviousData prevents flicker
 * - Returns empty arrays on error (never throws)
 */
export function useOrderbook({
  symbol,
  limit = 50,
  enabled = true,
}: UseOrderbookOptions): UseOrderbookResult {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<OrderbookResponse>({
    queryKey: ['orderbook', symbol, limit],
    queryFn: async () => {
      if (!symbol) {
        return {
          symbol: '',
          bids: [],
          asks: [],
          lastPrice: 0,
          timestamp: Date.now(),
        }
      }

      const normalizedSymbol = symbol.replace('/', '')
      const params = new URLSearchParams({
        symbol: normalizedSymbol,
        limit: limit.toString(),
      })

      const response = await fetch(`/api/markets/orderbook?${params}`)

      if (!response.ok) {
        const error = new Error(`Failed to fetch orderbook: ${response.statusText}`)
        logger.error('orderbook', `API error: ${response.status} ${response.statusText}`, {
          symbol,
          status: response.status,
        })
        throw error
      }

      const data: OrderbookResponse = await response.json()
      
      if (data.bids.length === 0 && data.asks.length === 0) {
        logger.warn('orderbook', 'Empty orderbook response', { symbol })
      }

      if (data.simulated) {
        logger.warn('orderbook', 'Using simulated orderbook data', { symbol })
      }

      return data
    },
    enabled: enabled && !!symbol,
    staleTime: STALE_TIMES.orderbook,
    refetchInterval: POLLING_INTERVALS.orderbook,
    keepPreviousData: true,
    refetchOnWindowFocus: false, // Don't refetch on tab focus
    retry: 1,
    retryDelay: 1000,
  })

  return {
    bids: data?.bids || [],
    asks: data?.asks || [],
    lastPrice: data?.lastPrice || 0,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  }
}


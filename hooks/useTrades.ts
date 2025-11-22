// useTrades Hook
// React Query hook for fetching recent trades with polling

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'

// Note: ErrorBanner should be used in the component that consumes this hook
// This hook returns error state for the component to handle

interface Trade {
  id: string
  price: number
  quantity: number
  side: 'buy' | 'sell'
  timestamp: string
  time: number
}

interface TradesResponse {
  symbol: string
  trades: Trade[]
  timestamp: number
  simulated?: boolean
}

interface UseTradesOptions {
  symbol: string | null
  limit?: number
  enabled?: boolean
}

interface UseTradesResult {
  trades: Trade[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  refetch: () => void
}

/**
 * useTrades Hook
 * 
 * Fetches recent trades from /api/markets/trades
 * Uses React Query for polling and caching
 * 
 * Features:
 * - 4s polling interval
 * - keepPreviousData prevents flicker
 * - Returns empty array on error (never throws)
 */
export function useTrades({
  symbol,
  limit = 50,
  enabled = true,
}: UseTradesOptions): UseTradesResult {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<TradesResponse>({
    queryKey: ['trades', symbol, limit],
    queryFn: async () => {
      if (!symbol) {
        return {
          symbol: '',
          trades: [],
          timestamp: Date.now(),
        }
      }

      const normalizedSymbol = symbol.replace('/', '')
      const params = new URLSearchParams({
        symbol: normalizedSymbol,
        limit: limit.toString(),
      })

      const response = await fetch(`/api/markets/trades?${params}`)

      if (!response.ok) {
        const error = new Error(`Failed to fetch trades: ${response.statusText}`)
        logger.error('trades', `API error: ${response.status} ${response.statusText}`, {
          symbol,
          status: response.status,
        })
        throw error
      }

      const data: TradesResponse = await response.json()
      
      if (data.trades.length === 0) {
        logger.warn('trades', 'Empty trades response', { symbol })
      }

      if (data.simulated) {
        logger.warn('trades', 'Using simulated trades data', { symbol })
      }

      return data
    },
    enabled: enabled && !!symbol,
    staleTime: STALE_TIMES.trades,
    refetchInterval: POLLING_INTERVALS.trades,
    keepPreviousData: true,
    refetchOnWindowFocus: false, // Don't refetch on tab focus
    retry: 1,
    retryDelay: 1000,
  })

  return {
    trades: data?.trades || [],
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  }
}


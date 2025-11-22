// useKlines Hook
// React Query hook for fetching real OHLC/kline data
// Provides stable, cached data with automatic refetching

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { Kline, KlineInterval, KlineResponse } from '@/types/klines'

// Note: ErrorBanner should be used in the component that consumes this hook
// This hook returns error state for the component to handle

interface UseKlinesOptions {
  marketId: string | null | undefined  // Market ID (e.g., "ethereum:0x123...:USDT")
  interval: KlineInterval
  limit?: number
  enabled?: boolean
}

interface UseKlinesResult {
  klines: Kline[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  isStale: boolean
  refetch: () => void
}

/**
 * useKlines Hook
 * 
 * SINGLE SOURCE OF TRUTH for chart/klines data in React components
 * 
 * Fetches real OHLC data from /api/markets/klines using 2-tier system:
 * - External OHLC (Binance/Bybit) for known majors
 * - Tick-based klines for all other tokens
 * 
 * Uses React Query for caching, automatic refetching, and stable data
 * 
 * Features:
 * - 20s cache (staleTime)
 * - Auto-refetch every 20s (refetchInterval)
 * - keepPreviousData prevents flicker on refetch
 * - Returns empty array on error (never throws)
 * 
 * ARCHITECTURE NOTES:
 * - All chart data comes from this hook (no scattered fetch calls)
 * - Klines use a 2-tier system (external provider OR tick-based)
 * - Klines data is cached server-side (klinesCache) and client-side (React Query)
 * 
 * @example
 * ```tsx
 * const { klines, isLoading } = useKlines({
 *   marketId: 'ethereum:0x123...:USDT',
 *   interval: '1h',
 *   limit: 200,
 * })
 * ```
 */
export function useKlines({
  marketId,
  interval,
  limit = 200,
  enabled = true,
}: UseKlinesOptions): UseKlinesResult {
  const {
    data,
    isLoading,
    isError,
    error,
    isStale: queryIsStale,
    refetch,
  } = useQuery<KlineResponse>({
    queryKey: ['klines', marketId, interval, limit],
    queryFn: async () => {
      if (!marketId) {
        return {
          marketId: '',
          interval,
          klines: [],
          stale: false,
          cached: false,
          timestamp: Date.now(),
        }
      }

      const params = new URLSearchParams({
        marketId,
        interval,
        limit: limit.toString(),
      })

      const response = await fetch(`/api/markets/klines?${params}`)

      if (!response.ok) {
        const error = new Error(`Failed to fetch klines: ${response.statusText}`)
        logger.error('klines', `API error: ${response.status} ${response.statusText}`, {
          marketId,
          interval,
          status: response.status,
        })
        throw error
      }

      const data: KlineResponse = await response.json()
      
      if (data.klines.length === 0 && !data.stale) {
        logger.warn('klines', 'Empty klines response', { marketId, interval })
      }

      if (data.stale) {
        logger.warn('klines', 'Serving stale klines data', { marketId, interval })
      }

      return data
    },
    enabled: enabled && !!marketId,
    staleTime: STALE_TIMES.klines,
    refetchInterval: POLLING_INTERVALS.klines,
    keepPreviousData: true, // Prevents flicker when refetching
    refetchOnWindowFocus: false, // Don't refetch on tab focus (reduce API calls)
    retry: 1, // Retry once on failure
    retryDelay: 1000, // Wait 1 second before retry
  })

  return {
    klines: data?.klines || [],
    isLoading,
    isError,
    error: error as Error | null,
    isStale: queryIsStale || data?.stale || false,
    refetch,
  }
}


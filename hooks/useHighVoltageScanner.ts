// useHighVoltageScanner Hook
// React Query hook for fetching High Voltage scanner data
// Provides stable, cached data with automatic refetching

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

export type ScannerParams = {
  chain: string            // "all", "solana", "bsc", etc.
  timeframe: "5m" | "15m" | "1h" | "4h" | "24h"
  minLiquidityUsd?: number
  riskFilter?: "Low" | "Medium" | "High" | "All"
  onlyTradeableOnNonex?: boolean  // For future use
}

interface ScannerResponse {
  tokens: HighVoltageToken[]
  stale?: boolean
  cached?: boolean
  error?: string
  timestamp?: number
}

interface UseHighVoltageScannerResult {
  tokens: HighVoltageToken[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  isStale: boolean
  refetch: () => void
}

/**
 * useHighVoltageScanner Hook
 * 
 * Fetches High Voltage tokens from /api/high-voltage/scanner
 * Uses React Query for caching, automatic refetching, and stable data
 * 
 * Features:
 * - 20-30s cache (staleTime)
 * - Auto-refetch every 20-30s (refetchInterval)
 * - keepPreviousData prevents flicker on refetch
 * - Returns empty array on error (never throws)
 */
export function useHighVoltageScanner(
  params: ScannerParams
): UseHighVoltageScannerResult {
  const {
    data,
    isLoading,
    isError,
    error,
    isStale: queryIsStale,
    refetch,
  } = useQuery<ScannerResponse>({
    queryKey: ['highVoltageScanner', params.chain, params.timeframe, params.minLiquidityUsd, params.riskFilter],
    queryFn: async () => {
      const searchParams = new URLSearchParams({
        chain: params.chain,
        timeframe: params.timeframe,
      })

      if (params.minLiquidityUsd !== undefined) {
        searchParams.append('minLiquidityUsd', params.minLiquidityUsd.toString())
      }

      if (params.riskFilter && params.riskFilter !== 'All') {
        searchParams.append('riskFilter', params.riskFilter)
      }

      const response = await fetch(`/api/high-voltage/scanner?${searchParams}`)

      if (!response.ok) {
        const error = new Error(`Failed to fetch high voltage tokens: ${response.statusText}`)
        logger.error('highVoltage', `API error: ${response.status} ${response.statusText}`, {
          params,
          status: response.status,
        })
        throw error
      }

      const data: ScannerResponse = await response.json()
      
      if (data.tokens.length === 0 && !data.stale) {
        logger.warn('highVoltage', 'Empty tokens response', params)
      }

      if (data.stale) {
        logger.warn('highVoltage', 'Serving stale high voltage data', params)
      }

      return data
    },
    staleTime: STALE_TIMES.markets || 20000, // 20s
    refetchInterval: POLLING_INTERVALS.markets || 30000, // 30s
    keepPreviousData: true, // Prevents flicker when refetching
    refetchOnWindowFocus: false, // Don't refetch on tab focus (reduce API calls)
    retry: 1, // Retry once on failure
    retryDelay: 1000, // Wait 1 second before retry
  })

  return {
    tokens: data?.tokens || [],
    isLoading,
    isError,
    error: error as Error | null,
    isStale: queryIsStale || data?.stale || false,
    refetch,
  }
}


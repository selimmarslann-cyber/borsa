// useHighVoltageNewToday Hook
// React Query hook for fetching new tokens listed today

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

interface NewTodayResponse {
  tokens: HighVoltageToken[]
  stale?: boolean
  error?: string
  timestamp?: number
}

interface UseHighVoltageNewTodayResult {
  tokens: HighVoltageToken[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  isStale: boolean
  refetch: () => void
}

/**
 * useHighVoltageNewToday Hook
 * 
 * Fetches new tokens from /api/high-voltage/new-today
 * Uses React Query for caching and automatic refetching
 */
export function useHighVoltageNewToday(): UseHighVoltageNewTodayResult {
  const {
    data,
    isLoading,
    isError,
    error,
    isStale: queryIsStale,
    refetch,
  } = useQuery<NewTodayResponse>({
    queryKey: ['highVoltageNewToday'],
    queryFn: async () => {
      const response = await fetch('/api/high-voltage/new-today')

      if (!response.ok) {
        const error = new Error(`Failed to fetch new tokens: ${response.statusText}`)
        logger.error('highVoltage', `API error: ${response.status} ${response.statusText}`)
        throw error
      }

      const data: NewTodayResponse = await response.json()
      
      if (data.tokens.length === 0 && !data.stale) {
        logger.warn('highVoltage', 'Empty new today tokens response')
      }

      if (data.stale) {
        logger.warn('highVoltage', 'Serving stale new today data')
      }

      return data
    },
    staleTime: STALE_TIMES.markets || 20000,
    refetchInterval: POLLING_INTERVALS.markets || 30000,
    keepPreviousData: true,
    refetchOnWindowFocus: false,
    retry: 1,
    retryDelay: 1000,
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


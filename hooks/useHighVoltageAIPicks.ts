// useHighVoltageAIPicks Hook
// React Query hook for fetching AI-picked tokens

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

interface AIPicksResponse {
  tokens: HighVoltageToken[]
  stale?: boolean
  error?: string
  timestamp?: number
}

interface UseHighVoltageAIPicksResult {
  tokens: HighVoltageToken[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  isStale: boolean
  refetch: () => void
}

/**
 * useHighVoltageAIPicks Hook
 * 
 * Fetches AI picks from /api/high-voltage/ai-picks
 * Uses React Query for caching and automatic refetching
 */
export function useHighVoltageAIPicks(): UseHighVoltageAIPicksResult {
  const {
    data,
    isLoading,
    isError,
    error,
    isStale: queryIsStale,
    refetch,
  } = useQuery<AIPicksResponse>({
    queryKey: ['highVoltageAIPicks'],
    queryFn: async () => {
      const response = await fetch('/api/high-voltage/ai-picks')

      if (!response.ok) {
        const error = new Error(`Failed to fetch AI picks: ${response.statusText}`)
        logger.error('highVoltage', `API error: ${response.status} ${response.statusText}`)
        throw error
      }

      const data: AIPicksResponse = await response.json()
      
      if (data.tokens.length === 0 && !data.stale) {
        logger.warn('highVoltage', 'Empty AI picks response')
      }

      if (data.stale) {
        logger.warn('highVoltage', 'Serving stale AI picks data')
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


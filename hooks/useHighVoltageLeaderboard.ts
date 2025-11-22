// useHighVoltageLeaderboard Hook
// React Query hook for fetching trader leaderboard

'use client'

import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { LeaderboardEntry } from '@/types/highVoltage'

interface LeaderboardResponse {
  traders: LeaderboardEntry[]
  stale?: boolean
  error?: string
  timestamp?: number
}

interface UseHighVoltageLeaderboardResult {
  traders: LeaderboardEntry[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  isStale: boolean
  refetch: () => void
}

/**
 * useHighVoltageLeaderboard Hook
 * 
 * Fetches leaderboard from /api/high-voltage/leaderboard
 * Uses React Query for caching and automatic refetching
 */
export function useHighVoltageLeaderboard(): UseHighVoltageLeaderboardResult {
  const {
    data,
    isLoading,
    isError,
    error,
    isStale: queryIsStale,
    refetch,
  } = useQuery<LeaderboardResponse>({
    queryKey: ['highVoltageLeaderboard'],
    queryFn: async () => {
      const response = await fetch('/api/high-voltage/leaderboard')

      if (!response.ok) {
        const error = new Error(`Failed to fetch leaderboard: ${response.statusText}`)
        logger.error('highVoltage', `API error: ${response.status} ${response.statusText}`)
        throw error
      }

      const data: LeaderboardResponse = await response.json()
      
      if (data.traders.length === 0 && !data.stale) {
        logger.warn('highVoltage', 'Empty leaderboard response')
      }

      if (data.stale) {
        logger.warn('highVoltage', 'Serving stale leaderboard data')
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
    traders: data?.traders || [],
    isLoading,
    isError,
    error: error as Error | null,
    isStale: queryIsStale || data?.stale || false,
    refetch,
  }
}


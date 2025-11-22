// useMarketsData Hook
// Fetches and filters market data with search, sorting, and advanced filters
// Uses React Query for caching, automatic refetching, and stable data

'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { POLLING_INTERVALS, STALE_TIMES } from '@/lib/config/polling'
import { logger } from '@/lib/utils/logger'
import type { MarketRow, MarketsResponse } from '@/types/markets'
import type { ChainId } from '@/types/chain'

interface UseMarketsDataOptions {
  chain: ChainId | 'all'
  tab: 'top50' | 'gainers' | 'losers' | 'new' | 'favorites'
  searchTerm?: string
  quoteAsset?: string
  marketType?: 'all' | 'spot' | 'perp'
  hideLowLiquidity?: boolean
  sortBy?: 'price' | 'change24h' | 'volume24h' | 'liquidityUsd'
  sortOrder?: 'asc' | 'desc'
  favorites?: Set<string>
}

interface UseMarketsDataResult {
  markets: MarketRow[]
  loading: boolean
  error: string | null
  total: number
}

/**
 * useMarketsData Hook
 * 
 * Fetches market data from /api/markets/top-50 and applies:
 * - Client-side search (symbol + name)
 * - Quote asset filtering
 * - Market type filtering
 * - Low liquidity hiding
 * - Column sorting
 * - Favorites filtering
 * 
 * Uses React Query for caching, automatic refetching, and stable data
 * Matches Binance/OKX pattern of client-side filtering for instant UX
 */
export function useMarketsData({
  chain,
  tab,
  searchTerm = '',
  quoteAsset = 'all',
  marketType = 'all',
  hideLowLiquidity = false,
  sortBy = 'volume24h',
  sortOrder = 'desc',
  favorites = new Set(),
}: UseMarketsDataOptions): UseMarketsDataResult {
  // Use React Query for data fetching
  const chainParam = chain === 'all' ? 'all' : chain
  const tabParam = tab === 'favorites' ? 'top50' : tab

  const {
    data,
    isLoading,
    isError,
    error: queryError,
  } = useQuery<MarketsResponse>({
    queryKey: ['markets', chainParam, tabParam],
    queryFn: async () => {
      const res = await fetch(
        `/api/markets/top-50?chain=${chainParam}&tab=${tabParam}`
      )

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data: MarketsResponse = await res.json()

      if (data.markets.length === 0) {
        logger.warn('markets', 'Empty markets response', { chain, tab })
      }

      if (data.stale) {
        logger.warn('markets', 'Serving stale markets data', { chain, tab })
      }

      return data
    },
    staleTime: STALE_TIMES.markets || 10000,
    refetchInterval: POLLING_INTERVALS.markets || 30000,
    keepPreviousData: true, // Prevents flicker when refetching
    refetchOnWindowFocus: false, // Don't refetch on tab focus (reduce API calls)
    retry: 1, // Retry once on failure
    retryDelay: 1000, // Wait 1 second before retry
  })

  const markets = data?.markets || []
  const loading = isLoading
  const error = isError ? (queryError?.message || 'Failed to fetch markets') : null

  // Apply filters and sorting
  const filteredAndSorted = useMemo(() => {
    let result = [...markets]

    // Filter by favorites tab
    if (tab === 'favorites') {
      result = result.filter((m) => favorites.has(m.id))
    }

    // Filter by search term (symbol + name)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim()
      result = result.filter(
        (m) =>
          m.symbol.toLowerCase().includes(term) ||
          m.name.toLowerCase().includes(term) ||
          m.baseSymbol.toLowerCase().includes(term)
      )
    }

    // Filter by quote asset
    if (quoteAsset !== 'all') {
      result = result.filter((m) => m.quoteSymbol.toUpperCase() === quoteAsset.toUpperCase())
    }

    // Filter by market type (for now, all are SPOT)
    if (marketType !== 'all' && marketType !== 'spot') {
      result = [] // No PERP markets yet
    }

    // Filter low liquidity
    if (hideLowLiquidity) {
      result = result.filter((m) => (m.liquidityUsd || 0) >= 100_000)
    }

    // Sort
    result.sort((a, b) => {
      let aValue: number
      let bValue: number

      switch (sortBy) {
        case 'price':
          aValue = a.price
          bValue = b.price
          break
        case 'change24h':
          aValue = a.change24h
          bValue = b.change24h
          break
        case 'volume24h':
          aValue = a.volume24h
          bValue = b.volume24h
          break
        case 'liquidityUsd':
          aValue = a.liquidityUsd || 0
          bValue = b.liquidityUsd || 0
          break
        default:
          return 0
      }

      if (sortOrder === 'asc') {
        return aValue - bValue
      } else {
        return bValue - aValue
      }
    })

    return result
  }, [markets, tab, searchTerm, quoteAsset, marketType, hideLowLiquidity, sortBy, sortOrder, favorites])

  return {
    markets: filteredAndSorted,
    loading,
    error,
    total: filteredAndSorted.length,
  }
}


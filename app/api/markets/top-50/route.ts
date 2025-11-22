// Markets Top-50 API Endpoint
// Stable, cached endpoint that frontend can trust 100%
// Never returns empty arrays unless it's the first time AND all providers failed
//
// ARCHITECTURE NOTES:
// - Markets data is cached (marketsCache) to avoid slow external calls
// - Each market fetch feeds tick store for building klines from our own data
// - All external API calls go through marketDataSource service (no direct fetches in components)

import { NextRequest, NextResponse } from 'next/server'
import { marketsCache } from '@/lib/cache/marketsCache'
import { marketDataSource } from '@/lib/services/marketDataSource'
import { logger } from '@/lib/utils/logger'
import { rateLimiters, applySecurityHeaders } from '@/lib/middleware'
import type { MarketChain, MarketTab, MarketsResponse } from '@/types/markets'

/**
 * GET /api/markets/top-50
 * 
 * SINGLE FAST, CACHED ENDPOINT for Markets page
 * 
 * This endpoint:
 * - Uses in-memory cache (60s TTL) for instant responses
 * - Returns stale data if providers fail (never empty screens)
 * - Refreshes in background (non-blocking)
 * - Frontend can trust this endpoint 100% - always returns data
 * 
 * Query params:
 * - chain: "all" | "ethereum" | "bsc" | "arbitrum" | "solana" | "base" | "optimism" | "polygon" | "zksync"
 * - tab: "top50" | "gainers" | "losers" | "new"
 * 
 * Returns:
 * - HTTP 200 with MarketsResponse
 * - Always includes markets array (never empty unless first time + all providers failed)
 * - stale: true if serving cached data due to upstream failure
 * 
 * This design eliminates:
 * - Slow responses (cached, instant)
 * - Empty tables (always returns data)
 * - Token flicker (stable cache)
 * - Multiple API calls (single endpoint)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now()
  
  // Rate limiting
  const rateLimit = await rateLimiters.public(request)
  if (rateLimit.limited) {
    return applySecurityHeaders(rateLimit.response!)
  }
  
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams
    const chainParam = searchParams.get('chain') || 'all'
    const tabParam = searchParams.get('tab') || 'top50'

    // Validate chain
    const validChains: MarketChain[] = [
      'all',
      'ethereum',
      'bsc',
      'arbitrum',
      'solana',
      'base',
      'optimism',
      'polygon',
      'zksync',
    ]
    const chain: MarketChain = validChains.includes(chainParam as MarketChain)
      ? (chainParam as MarketChain)
      : 'all'

    // Validate tab
    const validTabs: MarketTab[] = ['top50', 'gainers', 'losers', 'new']
    const tab: MarketTab = validTabs.includes(tabParam as MarketTab)
      ? (tabParam as MarketTab)
      : 'top50'

    // Check cache first
    const cached = marketsCache.get(chain, tab)
    const isFresh = marketsCache.isFresh(chain, tab)

    if (isFresh && cached) {
      logger.info('MarketsAPI', `Cache HIT: ${chain}:${tab}`)
      const response: MarketsResponse = {
        markets: cached,
        total: cached.length,
        cached: true,
        timestamp: Date.now(),
      }
      const jsonResponse = NextResponse.json(response)
      if (rateLimit.remaining !== undefined) {
        jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      }
      return applySecurityHeaders(jsonResponse)
    }

    // Cache is stale or missing - refresh in background
    logger.info('MarketsAPI', `Cache MISS/STALE: ${chain}:${tab}, refreshing...`)

    // If we have stale data, return it immediately and refresh in background
    if (cached && cached.length > 0) {
      // Trigger background refresh (don't await)
      refreshMarkets(chain, tab).catch((error) => {
        logger.error('MarketsAPI', 'Background refresh failed', error)
      })

      const response: MarketsResponse = {
        markets: cached,
        total: cached.length,
        stale: true,
        cached: true,
        error: 'Upstream providers failed, serving cached data.',
        timestamp: Date.now(),
      }
      const jsonResponse = NextResponse.json(response)
      if (rateLimit.remaining !== undefined) {
        jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      }
      return applySecurityHeaders(jsonResponse)
    }

    // No cache at all - fetch synchronously (first request)
    logger.info('MarketsAPI', `First request for ${chain}:${tab}, fetching...`)
    const markets = await marketDataSource.fetchMarkets(chain, tab)

    if (markets.length === 0) {
      // First time and all providers failed - return empty with error
      logger.warn('MarketsAPI', `No data available for ${chain}:${tab}`)
      const response: MarketsResponse = {
        markets: [],
        total: 0,
        error: 'No market data available. Please retry in a few seconds.',
        timestamp: Date.now(),
      }
      return applySecurityHeaders(NextResponse.json(response))
    }

    // Cache the fresh data
    marketsCache.set(chain, tab, markets)

    const response: MarketsResponse = {
      markets,
      total: markets.length,
      cached: false,
      timestamp: Date.now(),
    }

    const duration = Date.now() - startTime
    logger.info('MarketsAPI', `Fetched ${markets.length} markets in ${duration}ms`)

    const jsonResponse = NextResponse.json(response)
    if (rateLimit.remaining !== undefined) {
      jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
    }
    return applySecurityHeaders(jsonResponse)
  } catch (error) {
    logger.error('MarketsAPI', 'Unexpected error in GET handler', error)

    // Try to return stale cache as last resort
    const searchParams = request.nextUrl.searchParams
    const chainParam = searchParams.get('chain') || 'all'
    const tabParam = searchParams.get('tab') || 'top50'

    const validChains: MarketChain[] = [
      'all',
      'ethereum',
      'bsc',
      'arbitrum',
      'solana',
      'base',
      'optimism',
      'polygon',
      'zksync',
    ]
    const chain: MarketChain = validChains.includes(chainParam as MarketChain)
      ? (chainParam as MarketChain)
      : 'all'

    const validTabs: MarketTab[] = ['top50', 'gainers', 'losers', 'new']
    const tab: MarketTab = validTabs.includes(tabParam as MarketTab)
      ? (tabParam as MarketTab)
      : 'top50'

    const stale = marketsCache.getStale(chain, tab)

    if (stale && stale.length > 0) {
      const response: MarketsResponse = {
        markets: stale,
        total: stale.length,
        stale: true,
        cached: true,
        error: 'Upstream providers failed, serving cached data.',
        timestamp: Date.now(),
      }
      return applySecurityHeaders(NextResponse.json(response))
    }

    // Last resort: return empty array with error
    const response: MarketsResponse = {
      markets: [],
      total: 0,
      error: 'Failed to fetch markets. Please retry in a few seconds.',
      timestamp: Date.now(),
    }
    return applySecurityHeaders(NextResponse.json(response))
  }
}

/**
 * Background refresh function (non-blocking)
 */
async function refreshMarkets(chain: MarketChain, tab: MarketTab): Promise<void> {
  try {
    logger.info('MarketsAPI', `Background refresh: ${chain}:${tab}`)
    const markets = await marketDataSource.fetchMarkets(chain, tab)

    if (markets.length > 0) {
      marketsCache.set(chain, tab, markets)
      logger.info('MarketsAPI', `Background refresh successful: ${markets.length} markets`)
    } else {
      logger.warn('MarketsAPI', `Background refresh returned empty for ${chain}:${tab}`)
    }
  } catch (error) {
    logger.error('MarketsAPI', 'Background refresh error', error)
    // Don't throw - this is a background operation
  }
}


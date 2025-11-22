// Klines API Endpoint
// 2-tier system: External OHLC (Binance/Bybit) for majors, tick-based for others
// Stable endpoint that frontend can trust 100%
//
// ARCHITECTURE NOTES:
// - For known majors (BTC/USDT, ETH/USDT): uses external OHLC from Binance/Bybit
// - For all other tokens: builds klines from our own tick store (price ticks from market fetches)
// - This ensures charts work for ALL markets (majors + shitcoins)
// - All klines data is cached (klinesCache) to avoid slow external calls

import { NextRequest, NextResponse } from 'next/server'
import { klinesCache } from '@/lib/cache/klinesCache'
import { klineDataSource } from '@/lib/services/klineDataSource'
import { logger } from '@/lib/utils/logger'
import { rateLimiters, applySecurityHeaders } from '@/lib/middleware'
import type { KlineInterval, KlineResponse } from '@/types/klines'

/**
 * GET /api/markets/klines
 * 
 * 2-tier system:
 * 1. External OHLC (Binance/Bybit) for known majors
 * 2. Tick-based klines for all other tokens
 * 
 * Query params:
 * - marketId: string (required) - Market ID (e.g., "ethereum:0x123...:USDT" or "ethereum:BTC/USDT")
 * - interval: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" (default: "1m")
 * - limit?: number (default: 200)
 * 
 * Returns:
 * - HTTP 200 with KlineResponse
 * - Always includes klines array (never empty unless first time + all providers failed)
 * - stale: true if serving cached data after provider failure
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
    const marketIdParam = searchParams.get('marketId')
    const intervalParam = searchParams.get('interval') || '1m'
    const limitParam = parseInt(searchParams.get('limit') || '200')

    if (!marketIdParam) {
      const response = NextResponse.json(
        { error: 'marketId parameter is required' },
        { status: 400 }
      )
      return applySecurityHeaders(response)
    }

    // Validate interval
    const validIntervals: KlineInterval[] = ['1m', '5m', '15m', '1h', '4h', '1d']
    const interval: KlineInterval = validIntervals.includes(intervalParam as KlineInterval)
      ? (intervalParam as KlineInterval)
      : '1m'

    // Validate limit
    const limit = Math.min(Math.max(limitParam, 1), 1000) // Clamp between 1 and 1000

    // Check cache first (use marketId as key)
    const cached = klinesCache.get(marketIdParam, interval)
    const isFresh = klinesCache.isFresh(marketIdParam, interval)

    if (isFresh && cached) {
      logger.info('KlinesAPI', `Cache HIT: ${marketIdParam}:${interval}`)
      const response: KlineResponse = {
        marketId: marketIdParam,
        interval,
        klines: cached.slice(-limit), // Return only requested limit
        cached: true,
        timestamp: Date.now(),
      }
      const jsonResponse = NextResponse.json(response)
      if (rateLimit.remaining !== undefined) {
        jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      }
      return applySecurityHeaders(jsonResponse)
    }

    // Cache is stale or missing - fetch fresh data
    logger.info('KlinesAPI', `Cache MISS/STALE: ${marketIdParam}:${interval}, fetching...`)

    // If we have stale data, return it immediately and refresh in background
    if (cached && cached.length > 0) {
      // Trigger background refresh (don't await)
      refreshKlines(marketIdParam, interval, limit).catch((error) => {
        logger.error('KlinesAPI', 'Background refresh failed', error)
      })

      const response: KlineResponse = {
        marketId: marketIdParam,
        interval,
        klines: cached.slice(-limit),
        stale: true,
        cached: true,
        timestamp: Date.now(),
      }
      const jsonResponse = NextResponse.json(response)
      if (rateLimit.remaining !== undefined) {
        jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      }
      return applySecurityHeaders(jsonResponse)
    }

    // No cache at all - fetch synchronously (first request)
    logger.info('KlinesAPI', `First request for ${marketIdParam}:${interval}, fetching...`)
    const klines = await klineDataSource.fetchKlines({
      marketId: marketIdParam,
      interval,
      limit,
    })

    if (klines.length === 0) {
      // First time and all providers failed - return empty with error
      logger.warn('KlinesAPI', `No data available for ${marketIdParam}:${interval}`)
      const response: KlineResponse = {
        marketId: marketIdParam,
        interval,
        klines: [],
        stale: false,
        cached: false,
        timestamp: Date.now(),
      }
      return NextResponse.json(response)
    }

    // Cache the fresh data
    klinesCache.set(marketIdParam, interval, klines)

    const response: KlineResponse = {
      marketId: marketIdParam,
      interval,
      klines: klines.slice(-limit),
      cached: false,
      timestamp: Date.now(),
    }

    const duration = Date.now() - startTime
    logger.info('KlinesAPI', `Fetched ${klines.length} klines in ${duration}ms`)

    const jsonResponse = NextResponse.json(response)
    if (rateLimit.remaining !== undefined) {
      jsonResponse.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
    }
    return applySecurityHeaders(jsonResponse)
  } catch (error) {
    logger.error('KlinesAPI', 'Unexpected error in GET handler', error)

    // Try to return stale cache as last resort
    const searchParams = request.nextUrl.searchParams
    const marketIdParam = searchParams.get('marketId')
    const intervalParam = searchParams.get('interval') || '1m'

    if (marketIdParam) {
      const validIntervals: KlineInterval[] = ['1m', '5m', '15m', '1h', '4h', '1d']
      const interval: KlineInterval = validIntervals.includes(intervalParam as KlineInterval)
        ? (intervalParam as KlineInterval)
        : '1m'

      const stale = klinesCache.getStale(marketIdParam, interval)

      if (stale && stale.length > 0) {
        const limitParam = parseInt(searchParams.get('limit') || '200')
        const limit = Math.min(Math.max(limitParam, 1), 1000)

        const response: KlineResponse = {
          marketId: marketIdParam,
          interval,
          klines: stale.slice(-limit),
          stale: true,
          cached: true,
          timestamp: Date.now(),
        }
        return applySecurityHeaders(NextResponse.json(response))
      }
    }

    // Last resort: return empty array
    const response: KlineResponse = {
      marketId: searchParams.get('marketId') || 'UNKNOWN',
      interval: (searchParams.get('interval') as KlineInterval) || '1m',
      klines: [],
      stale: false,
      cached: false,
      timestamp: Date.now(),
    }
    return applySecurityHeaders(NextResponse.json(response))
  }
}

/**
 * Background refresh function (non-blocking)
 */
async function refreshKlines(
  marketId: string,
  interval: KlineInterval,
  limit: number
): Promise<void> {
  try {
    logger.info('KlinesAPI', `Background refresh: ${marketId}:${interval}`)
    const klines = await klineDataSource.fetchKlines({
      marketId,
      interval,
      limit: 500, // Fetch more for cache
    })

    if (klines.length > 0) {
      klinesCache.set(marketId, interval, klines)
      logger.info('KlinesAPI', `Background refresh successful: ${klines.length} klines`)
    } else {
      logger.warn('KlinesAPI', `Background refresh returned empty for ${marketId}:${interval}`)
    }
  } catch (error) {
    logger.error('KlinesAPI', 'Background refresh error', error)
    // Don't throw - this is a background operation
  }
}


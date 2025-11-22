// High Voltage Scanner API
// Returns high-risk/high-reward tokens across multiple chains
// Cached, stable endpoint that frontend can trust 100%

import { NextRequest, NextResponse } from 'next/server'
import { highVoltageCache } from '@/lib/cache/highVoltageCache'
import { scanHighVoltageTokens } from '@/lib/services/highVoltageScanner'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

/**
 * GET /api/high-voltage/scanner
 * 
 * Query params:
 * - chain: "all" | "ethereum" | "bsc" | "solana" | "arbitrum" | "base" | "optimism" | "polygon" | "zksync"
 * - timeframe: "5m" | "15m" | "1h" | "4h" | "24h" (default: "1h")
 * - minLiquidityUsd?: number
 * - riskFilter?: "Low" | "Medium" | "High" | "All"
 * 
 * Returns:
 * - HTTP 200 with { tokens: HighVoltageToken[], stale: boolean, error?: string }
 * - Always includes tokens array (never empty unless first time + all providers failed)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now()

  try {
    const searchParams = request.nextUrl.searchParams
    const chainParam = searchParams.get('chain') || 'all'
    const timeframeParam = searchParams.get('timeframe') || '1h'
    const minLiquidityUsdParam = searchParams.get('minLiquidityUsd')
    const riskFilterParam = searchParams.get('riskFilter') || 'All'

    // Validate timeframe
    const validTimeframes = ['5m', '15m', '1h', '4h', '24h']
    const timeframe = validTimeframes.includes(timeframeParam)
      ? (timeframeParam as '5m' | '15m' | '1h' | '4h' | '24h')
      : '1h'

    // Parse minLiquidityUsd
    const minLiquidityUsd = minLiquidityUsdParam
      ? parseInt(minLiquidityUsdParam)
      : undefined

    // Validate riskFilter
    const validRiskFilters = ['Low', 'Medium', 'High', 'All']
    const riskFilter = validRiskFilters.includes(riskFilterParam)
      ? (riskFilterParam as 'Low' | 'Medium' | 'High' | 'All')
      : 'All'

    // Check cache first
    const cached = highVoltageCache.get(chainParam, timeframe)
    const isFresh = highVoltageCache.isFresh(chainParam, timeframe)

    if (isFresh && cached) {
      logger.info('HighVoltageAPI', `Cache HIT: ${chainParam}:${timeframe}`)
      
      // Apply filters to cached data
      let filtered = [...cached]
      if (minLiquidityUsd !== undefined && minLiquidityUsd > 0) {
        filtered = filtered.filter((t) => (t.liquidityUsd || 0) >= minLiquidityUsd)
      }
      if (riskFilter !== 'All') {
        filtered = filtered.filter((t) => t.risk === riskFilter)
      }

      return NextResponse.json({
        tokens: filtered,
        stale: false,
        cached: true,
        timestamp: Date.now(),
      })
    }

    // Cache is stale or missing - refresh in background
    logger.info('HighVoltageAPI', `Cache MISS/STALE: ${chainParam}:${timeframe}, refreshing...`)

    // If we have stale data, return it immediately and refresh in background
    if (cached && cached.length > 0) {
      // Trigger background refresh (don't await)
      refreshHighVoltage(chainParam, timeframe, minLiquidityUsd, riskFilter).catch((error) => {
        logger.error('HighVoltageAPI', 'Background refresh failed', error)
      })

      // Apply filters to stale data
      let filtered = [...cached]
      if (minLiquidityUsd !== undefined && minLiquidityUsd > 0) {
        filtered = filtered.filter((t) => (t.liquidityUsd || 0) >= minLiquidityUsd)
      }
      if (riskFilter !== 'All') {
        filtered = filtered.filter((t) => t.risk === riskFilter)
      }

      return NextResponse.json({
        tokens: filtered,
        stale: true,
        cached: true,
        error: 'Upstream providers failed, serving cached data.',
        timestamp: Date.now(),
      })
    }

    // No cache at all - fetch synchronously (first request)
    logger.info('HighVoltageAPI', `First request for ${chainParam}:${timeframe}, fetching...`)
    const tokens = await scanHighVoltageTokens({
      chain: chainParam,
      timeframe,
      minLiquidityUsd,
      riskFilter,
    })

    if (tokens.length === 0) {
      logger.warn('HighVoltageAPI', `No data available for ${chainParam}:${timeframe}`)
      return NextResponse.json({
        tokens: [],
        stale: false,
        error: 'No high voltage tokens available. Please retry in a few seconds.',
        timestamp: Date.now(),
      })
    }

    // Cache the fresh data
    highVoltageCache.set(chainParam, timeframe, tokens)

    const duration = Date.now() - startTime
    logger.info('HighVoltageAPI', `Fetched ${tokens.length} tokens in ${duration}ms`)

    return NextResponse.json({
      tokens,
      stale: false,
      cached: false,
      timestamp: Date.now(),
    })
  } catch (error) {
    logger.error('HighVoltageAPI', 'Unexpected error in GET handler', error)

    // Try to return stale cache as last resort
    const searchParams = request.nextUrl.searchParams
    const chainParam = searchParams.get('chain') || 'all'
    const timeframeParam = searchParams.get('timeframe') || '1h'

    const stale = highVoltageCache.getStale(chainParam, timeframeParam)

    if (stale && stale.length > 0) {
      return NextResponse.json({
        tokens: stale,
        stale: true,
        cached: true,
        error: 'Upstream providers failed, serving cached data.',
        timestamp: Date.now(),
      })
    }

    // Last resort: return empty array
    return NextResponse.json({
      tokens: [],
      stale: false,
      error: 'Failed to fetch high voltage tokens. Please retry in a few seconds.',
      timestamp: Date.now(),
    })
  }
}

/**
 * Background refresh function (non-blocking)
 */
async function refreshHighVoltage(
  chain: string,
  timeframe: string,
  minLiquidityUsd?: number,
  riskFilter?: string
): Promise<void> {
  try {
    logger.info('HighVoltageAPI', `Background refresh: ${chain}:${timeframe}`)
    const tokens = await scanHighVoltageTokens({
      chain,
      timeframe: timeframe as any,
      minLiquidityUsd,
      riskFilter: riskFilter as any,
    })

    if (tokens.length > 0) {
      highVoltageCache.set(chain, timeframe, tokens)
      logger.info('HighVoltageAPI', `Background refresh successful: ${tokens.length} tokens`)
    } else {
      logger.warn('HighVoltageAPI', `Background refresh returned empty for ${chain}:${timeframe}`)
    }
  } catch (error) {
    logger.error('HighVoltageAPI', 'Background refresh error', error)
    // Don't throw - this is a background operation
  }
}


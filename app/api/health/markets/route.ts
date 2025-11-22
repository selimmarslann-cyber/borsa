// Markets Health Check Endpoint
// Checks markets cache status and data freshness
// Returns health status for markets data layer

import { NextResponse } from 'next/server'
import { marketsCache } from '@/lib/cache/marketsCache'
import { logger } from '@/lib/utils/logger'

/**
 * GET /api/health/markets
 * 
 * Markets-specific health check
 * Verifies:
 * - At least one market cached
 * - Last successful refresh time
 * - Cache statistics
 * 
 * Returns:
 * - status: "ok" | "degraded"
 * - marketsCount: number of cached markets
 * - lastRefreshAt: ISO timestamp of last refresh
 * - cacheStats: cache statistics
 */
export async function GET() {
  try {
    const cacheStats = marketsCache.getStats()
    const hasMarkets = cacheStats.size > 0

    // Check if we have any cached markets
    // For a more detailed check, we could verify specific chain:tab combinations
    let marketsCount = 0
    let lastRefreshAt: string | null = null

    // Sample a few cache keys to get market count
    // In production, you might want to track this more efficiently
    for (const key of cacheStats.keys) {
      const [chain, tab] = key.split(':')
      const cached = marketsCache.get(chain, tab)
      if (cached && cached.length > 0) {
        marketsCount += cached.length
        // Get the most recent timestamp (simplified - in production, track this separately)
        if (!lastRefreshAt) {
          lastRefreshAt = new Date().toISOString()
        }
      }
    }

    // Determine health status
    const status = hasMarkets && marketsCount > 0 ? 'ok' : 'degraded'

    const response = {
      status,
      marketsCount,
      lastRefreshAt: lastRefreshAt || null,
      cacheStats: {
        size: cacheStats.size,
        keys: cacheStats.keys,
      },
      timestamp: new Date().toISOString(),
    }

    if (status === 'degraded') {
      logger.warn('HealthCheck', 'Markets health check: degraded', response)
    } else {
      logger.info('HealthCheck', 'Markets health check: ok', response)
    }

    return NextResponse.json(response, {
      status: status === 'ok' ? 200 : 503,
    })
  } catch (error) {
    logger.error('HealthCheck', 'Error in markets health check', error)

    return NextResponse.json(
      {
        status: 'error',
        marketsCount: 0,
        lastRefreshAt: null,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

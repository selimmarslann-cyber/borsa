// High Voltage New Today API
// Returns tokens listed within last 24 hours

import { NextRequest, NextResponse } from 'next/server'
import { highVoltageCache } from '@/lib/cache/highVoltageCache'
import { scanHighVoltageTokens } from '@/lib/services/highVoltageScanner'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

/**
 * GET /api/high-voltage/new-today
 * 
 * Returns tokens with newToken === true or listedAt within last 24h
 * Sorted by ROI since listing or 24h volume
 * 
 * Returns:
 * - HTTP 200 with { tokens: HighVoltageToken[], stale: boolean }
 */
export async function GET(request: NextRequest) {
  try {
    // Fetch all chains with new tokens focus
    const allTokens = await scanHighVoltageTokens({
      chain: 'all',
      timeframe: '24h',
    })

    // Filter for new tokens (listed within 24h)
    const now = Date.now()
    const oneDayAgo = now - 24 * 60 * 60 * 1000

    const newTokens = allTokens
      .filter((token) => {
        if (token.newToken) return true
        if (token.listedAt) {
          const listedTime = new Date(token.listedAt).getTime()
          return listedTime > oneDayAgo
        }
        return false
      })
      .sort((a, b) => {
        // Sort by ROI since listing (if available) or 24h ROI, then by volume
        const roiA = a.roi24h || a.change24h || 0
        const roiB = b.roi24h || b.change24h || 0
        
        if (Math.abs(roiA - roiB) > 1) {
          return roiB - roiA // Higher ROI first
        }
        
        // If ROI similar, sort by volume
        return b.volume24h - a.volume24h
      })

    return NextResponse.json({
      tokens: newTokens,
      stale: false,
      timestamp: Date.now(),
    })
  } catch (error) {
    logger.error('HighVoltageAPI', 'Error fetching new today tokens', error)
    
    // Try to return stale cache
    const stale = highVoltageCache.getStale('all', '24h')
    if (stale && stale.length > 0) {
      const newTokens = stale.filter((t) => t.newToken || 
        (t.listedAt && new Date(t.listedAt).getTime() > Date.now() - 24 * 60 * 60 * 1000)
      )
      
      return NextResponse.json({
        tokens: newTokens,
        stale: true,
        timestamp: Date.now(),
      })
    }

    return NextResponse.json({
      tokens: [],
      stale: false,
      error: 'Failed to fetch new tokens.',
      timestamp: Date.now(),
    })
  }
}


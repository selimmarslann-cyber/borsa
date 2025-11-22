// High Voltage AI Picks API
// Returns tokens sorted by composite AI-like score
// High ROI + good volume + acceptable risk

import { NextRequest, NextResponse } from 'next/server'
import { highVoltageCache } from '@/lib/cache/highVoltageCache'
import { scanHighVoltageTokens } from '@/lib/services/highVoltageScanner'
import { logger } from '@/lib/utils/logger'
import type { HighVoltageToken } from '@/types/highVoltage'

/**
 * GET /api/high-voltage/ai-picks
 * 
 * Returns tokens sorted by composite score:
 * - High 1h/24h ROI
 * - Healthy volume
 * - Medium risk (not ultra rug)
 * - Some whale activity
 * 
 * Returns:
 * - HTTP 200 with { tokens: HighVoltageToken[], stale: boolean }
 */
export async function GET(request: NextRequest) {
  try {
    // Fetch all chains
    const allTokens = await scanHighVoltageTokens({
      chain: 'all',
      timeframe: '1h',
    })

    // Calculate composite score for each token
    const scoredTokens = allTokens.map((token) => {
      const roi1h = token.roi1h || 0
      const roi24h = token.roi24h || token.change24h || 0
      const volume24h = token.volume24h || 0
      const riskScore = token.nexRiskScore || 50
      const liquidityUsd = token.liquidityUsd || 0

      // Composite score formula:
      // - ROI component (40%): weighted average of 1h and 24h ROI
      // - Volume component (30%): normalized volume
      // - Risk component (20%): lower risk score = better (inverted)
      // - Liquidity component (10%): normalized liquidity
      // - Whale activity bonus (5%): heavy = +10, light = +5, none = 0

      const roiComponent = (roi1h * 0.6 + roi24h * 0.4) * 0.4
      const volumeComponent = Math.min(Math.log10(volume24h + 1) * 10, 100) * 0.3
      const riskComponent = (100 - riskScore) * 0.2
      const liquidityComponent = Math.min(Math.log10(liquidityUsd + 1) * 10, 100) * 0.1
      
      let whaleBonus = 0
      if (token.whaleActivity === 'heavy') whaleBonus = 10
      else if (token.whaleActivity === 'light') whaleBonus = 5

      const compositeScore = roiComponent + volumeComponent + riskComponent + liquidityComponent + whaleBonus

      return {
        token,
        score: compositeScore,
      }
    })

    // Filter: exclude ultra-high risk (risk score > 85)
    // Sort by composite score descending
    // Take top 20
    const aiPicks = scoredTokens
      .filter(({ token }) => (token.nexRiskScore || 50) <= 85)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
      .map(({ token }) => token)

    return NextResponse.json({
      tokens: aiPicks,
      stale: false,
      timestamp: Date.now(),
    })
  } catch (error) {
    logger.error('HighVoltageAPI', 'Error fetching AI picks', error)
    
    // Try to return stale cache
    const stale = highVoltageCache.getStale('all', '1h')
    if (stale && stale.length > 0) {
      // Apply same scoring and filtering
      const scoredTokens = stale.map((token) => {
        const roi1h = token.roi1h || 0
        const roi24h = token.roi24h || token.change24h || 0
        const volume24h = token.volume24h || 0
        const riskScore = token.nexRiskScore || 50
        const liquidityUsd = token.liquidityUsd || 0

        const roiComponent = (roi1h * 0.6 + roi24h * 0.4) * 0.4
        const volumeComponent = Math.min(Math.log10(volume24h + 1) * 10, 100) * 0.3
        const riskComponent = (100 - riskScore) * 0.2
        const liquidityComponent = Math.min(Math.log10(liquidityUsd + 1) * 10, 100) * 0.1
        
        let whaleBonus = 0
        if (token.whaleActivity === 'heavy') whaleBonus = 10
        else if (token.whaleActivity === 'light') whaleBonus = 5

        return {
          token,
          score: roiComponent + volumeComponent + riskComponent + liquidityComponent + whaleBonus,
        }
      })

      const aiPicks = scoredTokens
        .filter(({ token }) => (token.nexRiskScore || 50) <= 85)
        .sort((a, b) => b.score - a.score)
        .slice(0, 20)
        .map(({ token }) => token)

      return NextResponse.json({
        tokens: aiPicks,
        stale: true,
        timestamp: Date.now(),
      })
    }

    return NextResponse.json({
      tokens: [],
      stale: false,
      error: 'Failed to fetch AI picks.',
      timestamp: Date.now(),
    })
  }
}


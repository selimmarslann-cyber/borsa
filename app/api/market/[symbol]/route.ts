// Market Detail API
// Returns detailed market information from TokenRegistry and PoolRegistry

import { NextRequest, NextResponse } from 'next/server'
import { tokenRegistry } from '@/lib/registry/TokenRegistry'
import { poolRegistry } from '@/lib/registry/PoolRegistry'
import { tokenRiskEngine } from '@/lib/risk/TokenRiskEngine'

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const { symbol } = params

    // Extract token symbol (remove /USDT or other quote pairs)
    const tokenSymbol = symbol.split('/')[0].toUpperCase()

    // Get token from registry
    const token = tokenRegistry.getTokenBySymbol(tokenSymbol)
    if (!token) {
      return NextResponse.json(
        { error: 'Token not found' },
        { status: 404 }
      )
    }

    // Get all pools for this token
    const pools = poolRegistry.getPoolsByToken(tokenSymbol)

    // Get best pool (highest liquidity)
    const bestPool = pools.reduce((best, current) => {
      const bestLiquidity = best?.liquidityUsd || 0
      const currentLiquidity = current.liquidityUsd || 0
      return currentLiquidity > bestLiquidity ? current : best
    }, pools[0])

    // Calculate risk score (async, use default for now)
    // TODO: Make this async or cache risk scores
    const riskScore = 75 // Default medium risk

    // Determine risk level
    let riskLevel: 'low' | 'medium' | 'high' = 'medium'
    if (riskScore >= 80) riskLevel = 'low'
    else if (riskScore >= 60) riskLevel = 'medium'
    else riskLevel = 'high'

    // Build market data
    const marketData = {
      symbol: tokenSymbol,
      name: token.name,
      rank: token.rank,
      logoUrl: token.logoUrl,
      price: bestPool?.price || token.priceUsd || 0,
      change24h: bestPool?.priceChange24h || token.priceChange24h || 0,
      volume24h: bestPool?.volume24hUsd || 0,
      liquidityUsd: bestPool?.liquidityUsd || 0,
      riskScore,
      riskLevel,
      chainId: bestPool?.chainId || 1,
      token: token,
      pools: pools,
      bestPool: bestPool,
    }

    return NextResponse.json(marketData)
  } catch (error) {
    console.error('Error fetching market data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    )
  }
}


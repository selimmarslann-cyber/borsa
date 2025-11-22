// Token Risk Score API
// Returns risk score for a token

import { NextRequest, NextResponse } from 'next/server'
import { tokenRiskEngine } from '@/lib/risk/TokenRiskEngine'
import type { ChainId } from '@/types/chain'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tokenAddress = searchParams.get('tokenAddress')
    const chainId = (searchParams.get('chainId') || 'ethereum') as ChainId

    if (!tokenAddress) {
      return NextResponse.json(
        { error: 'tokenAddress parameter is required' },
        { status: 400 }
      )
    }

    const riskScore = await tokenRiskEngine.computeRiskScore(tokenAddress, chainId)

    return NextResponse.json({
      tokenAddress,
      chainId,
      riskScore: riskScore.score,
      riskLevel: riskScore.level,
      factors: riskScore.factors,
    })
  } catch (error) {
    console.error('Error computing risk score:', error)
    return NextResponse.json(
      { error: 'Failed to compute risk score' },
      { status: 500 }
    )
  }
}


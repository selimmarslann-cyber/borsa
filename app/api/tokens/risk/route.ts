// Token Risk Assessment API
// Returns risk analysis for a token

import { NextRequest, NextResponse } from 'next/server'
import { riskAnalyzer } from '@/lib/market/RiskAnalyzer'
import type { ChainId } from '@/types/chain'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId
    const tokenAddress = searchParams.get('tokenAddress')

    if (!tokenAddress) {
      return NextResponse.json(
        { error: 'tokenAddress parameter is required' },
        { status: 400 }
      )
    }

    const assessment = await riskAnalyzer.analyzeToken(chain, tokenAddress)

    return NextResponse.json(assessment)
  } catch (error) {
    console.error('Error analyzing token risk:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to analyze token risk' },
      { status: 500 }
    )
  }
}


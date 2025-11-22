// Price Consensus API
// Returns price consensus from multiple sources

import { NextRequest, NextResponse } from 'next/server'
import { marketOrchestrator } from '@/lib/market/MarketOrchestrator'
import type { ChainId } from '@/types/chain'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId
    const tokenAddress = searchParams.get('tokenAddress')
    const quoteTokenAddress = searchParams.get('quoteTokenAddress') || ''

    if (!tokenAddress) {
      return NextResponse.json(
        { error: 'tokenAddress parameter is required' },
        { status: 400 }
      )
    }

    const consensus = await marketOrchestrator.getPriceConsensus(
      chain,
      tokenAddress,
      quoteTokenAddress
    )

    return NextResponse.json(consensus)
  } catch (error) {
    console.error('Error fetching price consensus:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch price consensus' },
      { status: 500 }
    )
  }
}


// Perp Markets API
// Returns available perpetual markets from all providers

import { NextRequest, NextResponse } from 'next/server'
import { perpRouter } from '@/lib/perps/PerpRouter'
import type { ChainId } from '@/types/chain'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chain = (searchParams.get('chain') || 'arbitrum') as ChainId

    const markets = await perpRouter.getSupportedMarkets(chain)

    return NextResponse.json({
      chain,
      markets,
      count: markets.length,
    })
  } catch (error) {
    console.error('Error fetching perp markets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch perp markets' },
      { status: 500 }
    )
  }
}


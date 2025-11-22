// Perp Market Info API
// Returns market information for a specific symbol

import { NextRequest, NextResponse } from 'next/server'
import { perpRouter } from '@/lib/perps/PerpRouter'
import type { ChainId } from '@/types/chain'

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const { symbol } = params
    const searchParams = request.nextUrl.searchParams
    const chain = (searchParams.get('chain') || 'arbitrum') as ChainId

    const marketInfo = await perpRouter.getMarketInfo(chain, symbol)

    if (!marketInfo) {
      return NextResponse.json(
        { error: `Market ${symbol} not found on ${chain}` },
        { status: 404 }
      )
    }

    return NextResponse.json(marketInfo)
  } catch (error) {
    console.error('Error fetching perp market info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch perp market info' },
      { status: 500 }
    )
  }
}


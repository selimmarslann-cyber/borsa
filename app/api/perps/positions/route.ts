// User Positions API
// Returns user's open positions from all perp providers

import { NextRequest, NextResponse } from 'next/server'
import { perpRouter } from '@/lib/perps/PerpRouter'
import type { ChainId } from '@/types/chain'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chain = (searchParams.get('chain') || 'arbitrum') as ChainId
    const walletAddress = searchParams.get('wallet')

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet parameter is required' },
        { status: 400 }
      )
    }

    const positions = await perpRouter.getUserPositions(chain, walletAddress)

    return NextResponse.json({
      chain,
      walletAddress,
      positions,
      count: positions.length,
    })
  } catch (error) {
    console.error('Error fetching user positions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user positions' },
      { status: 500 }
    )
  }
}


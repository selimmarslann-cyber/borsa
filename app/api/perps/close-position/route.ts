// Close Position API
// Returns transaction data for closing a position (user signs and sends)

import { NextRequest, NextResponse } from 'next/server'
import { perpRouter } from '@/lib/perps/PerpRouter'
import type { ChainId } from '@/types/chain'
import type { ClosePositionParams } from '@/types/perps'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ClosePositionParams

    // Validate required fields
    if (!body.positionId || !body.symbol || !body.chain || !body.provider || !body.walletAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Build transaction data
    const txData = await perpRouter.buildClosePositionTx({
      chain: body.chain,
      symbol: body.symbol,
      positionId: body.positionId,
      provider: body.provider,
      size: body.size,
      walletAddress: body.walletAddress,
    })

    return NextResponse.json({
      txData,
      message: 'Transaction data ready. User must sign and send via wallet.',
    })
  } catch (error) {
    console.error('Error building close position tx:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to build close position transaction' },
      { status: 500 }
    )
  }
}


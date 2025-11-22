// Open Position API
// Returns transaction data for opening a position (user signs and sends)

import { NextRequest, NextResponse } from 'next/server'
import { perpRouter } from '@/lib/perps/PerpRouter'
import type { ChainId } from '@/types/chain'
import type { OpenPositionParams } from '@/types/perps'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as OpenPositionParams

    // Validate required fields
    if (!body.symbol || !body.chain || !body.side || !body.leverage || !body.collateralAmount || !body.walletAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Build transaction data
    const result = await perpRouter.buildOpenPositionTx({
      chain: body.chain,
      symbol: body.symbol,
      side: body.side,
      leverage: body.leverage,
      collateralAmount: body.collateralAmount,
      orderType: body.orderType || 'market',
      limitPrice: body.limitPrice,
      stopPrice: body.stopPrice,
      walletAddress: body.walletAddress,
    })

    return NextResponse.json({
      txData: result.txData,
      provider: result.provider,
      marketInfo: result.marketInfo,
      message: 'Transaction data ready. User must sign and send via wallet.',
    })
  } catch (error) {
    console.error('Error building open position tx:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to build open position transaction' },
      { status: 500 }
    )
  }
}


// Bridge Supported Tokens API
// Returns tokens supported for bridging on a specific chain

import { NextRequest, NextResponse } from 'next/server'
import { bridgeClient } from '@/lib/bridge/bridge-client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chainId = parseInt(searchParams.get('chainId') || '0')

    if (!chainId) {
      return NextResponse.json(
        { error: 'chainId parameter is required' },
        { status: 400 }
      )
    }

    const tokens = await bridgeClient.getSupportedTokens(chainId)

    return NextResponse.json({
      chainId,
      tokens,
      count: tokens.length,
    })
  } catch (error) {
    console.error('Error fetching bridge tokens:', error)
    return NextResponse.json(
      { error: 'Failed to fetch supported tokens' },
      { status: 500 }
    )
  }
}


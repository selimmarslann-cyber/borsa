// Bridge Quote API
// Returns best route for bridging tokens between chains

import { NextRequest, NextResponse } from 'next/server'
import { bridgeClient } from '@/lib/bridge/bridge-client'
import type { BridgeQuoteRequest } from '@/types/bridge'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as BridgeQuoteRequest

    // Validate required fields
    if (!body.fromChainId || !body.toChainId || !body.fromTokenAddress || !body.toTokenAddress || !body.amount) {
      return NextResponse.json(
        { error: 'Missing required fields: fromChainId, toChainId, fromTokenAddress, toTokenAddress, amount' },
        { status: 400 }
      )
    }

    // Get best route
    const route = await bridgeClient.getBestRoute(body)

    if (!route) {
      return NextResponse.json(
        { error: 'No route found for this token/chain pair' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      route,
      message: 'Route found. User must sign and send transaction via wallet.',
    })
  } catch (error) {
    console.error('Error fetching bridge quote:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch bridge quote' },
      { status: 500 }
    )
  }
}


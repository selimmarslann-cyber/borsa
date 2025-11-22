// Bridge Supported Chains API
// Returns all chains supported by bridge aggregator

import { NextRequest, NextResponse } from 'next/server'
import { bridgeClient } from '@/lib/bridge/bridge-client'

export async function GET(request: NextRequest) {
  try {
    const chains = await bridgeClient.getSupportedChains()

    return NextResponse.json({
      chains,
      count: chains.length,
    })
  } catch (error) {
    console.error('Error fetching bridge chains:', error)
    return NextResponse.json(
      { error: 'Failed to fetch supported chains' },
      { status: 500 }
    )
  }
}


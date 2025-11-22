// Bridge Route API (GET endpoint for simple route query)
// Returns bridge route information

import { NextRequest, NextResponse } from 'next/server'
import { bridgeClient } from '@/lib/bridge/bridge-client'
import type { BridgeQuoteRequest } from '@/types/bridge'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromChainId = searchParams.get('fromChainId')
    const toChainId = searchParams.get('toChainId')
    const token = searchParams.get('token')
    const amount = searchParams.get('amount')

    if (!fromChainId || !toChainId || !token || !amount) {
      return NextResponse.json(
        { error: 'Missing required parameters: fromChainId, toChainId, token, amount' },
        { status: 400 }
      )
    }

    // For now, return mock route
    // In production, use bridgeClient.getBestRoute()
    const amountNum = parseFloat(amount)
    const mockRoute = {
      estimatedReceive: (amountNum * 0.995).toFixed(6), // 0.5% fee (mock)
      protocolName: 'Stargate (mock)',
      txData: {
        to: '0x0000000000000000000000000000000000000000',
        data: '0x',
        value: '0',
      },
      estimatedTime: 600, // 10 minutes
    }

    return NextResponse.json({ route: mockRoute })
  } catch (error) {
    console.error('Error fetching bridge route:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bridge route' },
      { status: 500 }
    )
  }
}


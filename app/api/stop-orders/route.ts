// Stop-Market Order API
// POST /api/stop-orders - Create a new stop-market order

import { NextRequest, NextResponse } from 'next/server'
import { StopOrderTrigger } from '@/lib/services/stopOrderTrigger'
import type { StopOrderInput } from '@/types/stop-order'

// TODO: Replace with actual auth middleware
function getUserId(request: NextRequest): string {
  const userId = request.headers.get('x-user-id') || 'demo-user-1'
  return userId
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request)
    const body = await request.json()

    // Validate request body
    const { marketSymbol, side, triggerPrice, quantity } = body

    if (!marketSymbol || !side || !triggerPrice || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields: marketSymbol, side, triggerPrice, quantity' },
        { status: 400 }
      )
    }

    // Validate side
    if (side !== 'buy' && side !== 'sell') {
      return NextResponse.json({ error: 'Invalid side: must be "buy" or "sell"' }, { status: 400 })
    }

    // Validate trigger price
    if (triggerPrice <= 0) {
      return NextResponse.json({ error: 'Trigger price must be > 0' }, { status: 400 })
    }

    // Validate quantity
    if (quantity <= 0) {
      return NextResponse.json({ error: 'Quantity must be > 0' }, { status: 400 })
    }

    // Build stop order input
    const stopOrderInput: StopOrderInput = {
      marketSymbol,
      side,
      triggerPrice,
      quantity,
    }

    // Create stop order
    const stopOrder = StopOrderTrigger.createStopOrder(userId, stopOrderInput)

    // Add camelCase aliases for response
    const response = {
      ...stopOrder,
      userId: stopOrder.user_id,
      marketId: stopOrder.market_id,
      marketSymbol: stopOrder.market_symbol,
      triggerPrice: stopOrder.trigger_price,
      orderType: stopOrder.order_type,
      createdAt: stopOrder.created_at,
      updatedAt: stopOrder.updated_at,
      triggeredAt: stopOrder.triggered_at,
    }

    return NextResponse.json({ stopOrder: response })
  } catch (error) {
    console.error('Error creating stop order:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create stop order' },
      { status: 500 }
    )
  }
}


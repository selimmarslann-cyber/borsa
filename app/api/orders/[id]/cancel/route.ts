// Order Cancel API
// POST /api/orders/[id]/cancel - Cancel an open or partially filled order

import { NextRequest, NextResponse } from 'next/server'
import { MatchingEngine } from '@/lib/services/matchingEngine'

// TODO: Replace with actual auth middleware
function getUserId(request: NextRequest): string {
  const userId = request.headers.get('x-user-id') || 'demo-user-1'
  return userId
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = getUserId(request)
    const orderId = params.id

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    // Cancel order via matching engine
    const canceledOrder = MatchingEngine.cancelOrder(orderId, userId)

    // Add camelCase aliases for response
    const order = {
      ...canceledOrder,
      marketId: canceledOrder.market_id,
      marketSymbol: canceledOrder.market_symbol,
      userId: canceledOrder.user_id,
      filledQuantity: canceledOrder.filled_quantity,
      createdAt: canceledOrder.created_at,
      updatedAt: canceledOrder.updated_at,
      executedAt: canceledOrder.executed_at,
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('Error canceling order:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to cancel order' },
      { status: 500 }
    )
  }
}


// Stop Order Cancel API
// POST /api/stop-orders/[id]/cancel - Cancel an active stop order

import { NextRequest, NextResponse } from 'next/server'
import { StopOrderTrigger } from '@/lib/services/stopOrderTrigger'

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
    const stopOrderId = params.id

    if (!stopOrderId) {
      return NextResponse.json({ error: 'Stop order ID is required' }, { status: 400 })
    }

    // Cancel stop order
    const canceledStopOrder = StopOrderTrigger.cancelStopOrder(stopOrderId, userId)

    // Add camelCase aliases for response
    const response = {
      ...canceledStopOrder,
      userId: canceledStopOrder.user_id,
      marketId: canceledStopOrder.market_id,
      marketSymbol: canceledStopOrder.market_symbol,
      triggerPrice: canceledStopOrder.trigger_price,
      orderType: canceledStopOrder.order_type,
      createdAt: canceledStopOrder.created_at,
      updatedAt: canceledStopOrder.updated_at,
      triggeredAt: canceledStopOrder.triggered_at,
    }

    return NextResponse.json({ stopOrder: response })
  } catch (error) {
    console.error('Error canceling stop order:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to cancel stop order' },
      { status: 500 }
    )
  }
}


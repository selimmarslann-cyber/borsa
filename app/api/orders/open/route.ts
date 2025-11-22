// Open Orders API
// GET /api/orders/open - Get user's open and partially filled orders

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// TODO: Replace with actual auth middleware
function getUserId(request: NextRequest): string {
  const userId = request.headers.get('x-user-id') || 'demo-user-1'
  return userId
}

export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request)
    const searchParams = request.nextUrl.searchParams
    const marketSymbol = searchParams.get('marketSymbol') || undefined

    // Get open and partially filled orders for user
    const orders = db.getOrders({
      userId,
      status: ['open', 'partially_filled'],
      marketSymbol,
    })

    // Add camelCase aliases for response
    const ordersWithCamelCase = orders.map((order) => ({
      ...order,
      marketId: order.market_id,
      marketSymbol: order.market_symbol,
      userId: order.user_id,
      filledQuantity: order.filled_quantity,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      executedAt: order.executed_at,
    }))

    return NextResponse.json({ orders: ordersWithCamelCase })
  } catch (error) {
    console.error('Error fetching open orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch open orders' },
      { status: 500 }
    )
  }
}


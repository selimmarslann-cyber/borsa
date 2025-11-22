// Order History API
// GET /api/orders/history - Get user's filled and canceled orders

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
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const marketSymbol = searchParams.get('marketSymbol') || undefined

    // Get filled and canceled orders for user
    const allOrders = db.getOrders({
      userId,
      status: ['filled', 'canceled'],
      marketSymbol,
    })

    // Pagination
    const orders = allOrders.slice(offset, offset + limit)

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

    return NextResponse.json({
      orders: ordersWithCamelCase,
      count: orders.length,
      total: allOrders.length,
      offset,
      limit,
    })
  } catch (error) {
    console.error('Error fetching order history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order history' },
      { status: 500 }
    )
  }
}


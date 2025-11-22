// Order Placement API
// POST /api/orders - Place a new spot order
// Production-grade: Rate limiting, authentication, validation

import { NextRequest, NextResponse } from 'next/server'
import { MatchingEngine } from '@/lib/services/matchingEngine'
import { validateOrder } from '@/lib/risk-guardrails'
import { db } from '@/lib/db'
import { rateLimiters, authenticate, validateBody, applySecurityHeaders, handleCORS } from '@/lib/middleware'
import { z } from 'zod'
import type { OrderInput } from '@/types/exchange'

// Order validation schema
const OrderSchema = z.object({
  marketSymbol: z.string().regex(/^[A-Z0-9]+\/[A-Z0-9]+$/, 'Invalid market symbol format'),
  side: z.enum(['buy', 'sell']),
  type: z.enum(['limit', 'market', 'stop_limit', 'stop_market']),
  quantity: z.number().positive('Quantity must be > 0'),
  price: z.number().positive('Price must be > 0').optional(),
  timeInForce: z.enum(['GTC', 'IOC', 'FOK']).optional().default('GTC'),
  isPostOnly: z.boolean().optional().default(false),
})

export async function OPTIONS(request: NextRequest) {
  return handleCORS(request) || new NextResponse(null, { status: 204 })
}

export async function POST(request: NextRequest) {
  try {
    // CORS preflight
    const corsResponse = handleCORS(request)
    if (corsResponse) return corsResponse

    // Rate limiting
    const rateLimit = await rateLimiters.trading(request)
    if (rateLimit.limited) {
      return applySecurityHeaders(rateLimit.response!)
    }

    // Authentication
    const auth = await authenticate(request, { requireAuth: true })
    if (!auth.authenticated) {
      return applySecurityHeaders(auth.response!)
    }

    const userId = auth.userId!

    // Input validation
    const validation = await validateBody(request, OrderSchema)
    if (!validation.valid) {
      return applySecurityHeaders(validation.response!)
    }

    const body = validation.data!

    // Additional validation for limit orders
    if ((body.type === 'limit' || body.type === 'stop_limit') && !body.price) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Limit orders must have a valid price > 0' },
          { status: 400 }
        )
      )
    }

    // Get current price for risk validation
    const stats = db.getMarketStats(body.marketSymbol)
    const currentPrice = stats?.last_price || 0

    // Build order input
    const orderInput: OrderInput = {
      marketSymbol: body.marketSymbol,
      side: body.side,
      type: body.type,
      price: body.type === 'limit' || body.type === 'stop_limit' ? body.price : undefined,
      quantity: body.quantity,
      timeInForce: body.timeInForce || 'GTC',
      isPostOnly: body.isPostOnly || false,
    }

    // Validate order against risk guardrails
    const riskValidation = validateOrder(orderInput, currentPrice)
    if (!riskValidation.valid) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Order validation failed', details: riskValidation.errors },
          { status: 400 }
        )
      )
    }

    // Place order via matching engine
    const result = await MatchingEngine.placeOrder(userId, orderInput)

    // Add camelCase aliases for response
    const order = {
      ...result.order,
      marketId: result.order.market_id,
      marketSymbol: result.order.market_symbol,
      userId: result.order.user_id,
      filledQuantity: result.order.filled_quantity,
      createdAt: result.order.created_at,
      updatedAt: result.order.updated_at,
      executedAt: result.order.executed_at,
    }

    const response = NextResponse.json({
      order,
      trades: result.trades.map((trade) => ({
        id: trade.id,
        price: trade.price,
        quantity: trade.quantity,
        side: trade.side,
        executedAt: trade.executed_at,
      })),
    })

    // Add rate limit headers
    if (rateLimit.remaining !== undefined) {
      response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      if (rateLimit.resetTime) {
        response.headers.set('X-RateLimit-Reset', rateLimit.resetTime.toString())
      }
    }

    return applySecurityHeaders(response)
  } catch (error) {
    console.error('Error placing order:', error)
    const errorResponse = NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to place order' },
      { status: 500 }
    )
    return applySecurityHeaders(errorResponse)
  }
}


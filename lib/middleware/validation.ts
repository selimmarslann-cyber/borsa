// Input Validation Middleware
// Zod-based validation for API endpoints

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

/**
 * Validate request body with Zod schema
 * 
 * Usage:
 * ```typescript
 * const OrderSchema = z.object({
 *   marketSymbol: z.string(),
 *   side: z.enum(['buy', 'sell']),
 *   type: z.enum(['limit', 'market']),
 *   quantity: z.number().positive(),
 *   price: z.number().positive().optional(),
 * })
 * 
 * export async function POST(request: NextRequest) {
 *   const validation = await validateBody(request, OrderSchema)
 *   if (!validation.valid) {
 *     return validation.response
 *   }
 *   
 *   const body = validation.data
 *   // Continue with validated data...
 * }
 * ```
 */
export async function validateBody<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{
  valid: boolean
  data?: T
  response?: NextResponse
  errors?: z.ZodError
}> {
  try {
    const body = await request.json()
    const result = schema.safeParse(body)

    if (!result.success) {
      return {
        valid: false,
        errors: result.error,
        response: NextResponse.json(
          {
            error: 'Validation failed',
            details: result.error.errors.map((err) => ({
              path: err.path.join('.'),
              message: err.message,
            })),
          },
          { status: 400 }
        ),
      }
    }

    return {
      valid: true,
      data: result.data,
    }
  } catch (error) {
    return {
      valid: false,
      response: NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      ),
    }
  }
}

/**
 * Validate query parameters with Zod schema
 */
export function validateQuery<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): {
  valid: boolean
  data?: T
  response?: NextResponse
  errors?: z.ZodError
} {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries())
    const result = schema.safeParse(params)

    if (!result.success) {
      return {
        valid: false,
        errors: result.error,
        response: NextResponse.json(
          {
            error: 'Invalid query parameters',
            details: result.error.errors.map((err) => ({
              path: err.path.join('.'),
              message: err.message,
            })),
          },
          { status: 400 }
        ),
      }
    }

    return {
      valid: true,
      data: result.data,
    }
  } catch (error) {
    return {
      valid: false,
      response: NextResponse.json(
        { error: 'Invalid query parameters' },
        { status: 400 }
      ),
    }
  }
}

/**
 * Common validation schemas
 */
export const commonSchemas = {
  // Market symbol validation
  marketSymbol: z.string().regex(/^[A-Z0-9]+\/[A-Z0-9]+$/, 'Invalid market symbol format'),

  // Order side
  orderSide: z.enum(['buy', 'sell']),

  // Order type
  orderType: z.enum(['limit', 'market', 'stop_limit', 'stop_market']),

  // Positive number
  positiveNumber: z.number().positive(),

  // Non-negative number
  nonNegativeNumber: z.number().nonnegative(),

  // Ethereum address
  ethereumAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address'),

  // Chain ID
  chainId: z.string().or(z.number()),

  // Pagination
  pagination: z.object({
    limit: z.coerce.number().int().min(1).max(1000).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  }),
}


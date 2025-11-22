// API Wrapper
// Wraps API routes with common middleware (rate limiting, auth, validation, security)

import { NextRequest, NextResponse } from 'next/server'
import { rateLimiters, authenticate, applySecurityHeaders, handleCORS } from './index'

interface ApiWrapperOptions {
  requireAuth?: boolean
  requireWallet?: boolean
  rateLimit?: 'public' | 'trading' | 'admin' | 'bridge'
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
}

/**
 * API Route Wrapper
 * Applies common middleware to API routes
 * 
 * Usage:
 * ```typescript
 * export const POST = apiWrapper(async (request, { userId }) => {
 *   // Your route handler
 *   return NextResponse.json({ success: true })
 * }, {
 *   requireAuth: true,
 *   rateLimit: 'trading',
 *   method: 'POST',
 * })
 * ```
 */
export function apiWrapper(
  handler: (
    request: NextRequest,
    context: { userId?: string; walletAddress?: string }
  ) => Promise<NextResponse>,
  options: ApiWrapperOptions = {}
) {
  return async (request: NextRequest) => {
    // CORS preflight
    const corsResponse = handleCORS(request)
    if (corsResponse) return corsResponse

    // Method check
    if (options.method && request.method !== options.method) {
      return applySecurityHeaders(
        NextResponse.json({ error: `Method ${request.method} not allowed` }, { status: 405 })
      )
    }

    // Rate limiting
    if (options.rateLimit) {
      const rateLimiter = rateLimiters[options.rateLimit]
      const rateLimit = await rateLimiter(request)
      if (rateLimit.limited) {
        return applySecurityHeaders(rateLimit.response!)
      }
    }

    // Authentication
    if (options.requireAuth || options.requireWallet) {
      const auth = await authenticate(request, {
        requireAuth: options.requireAuth,
        requireWallet: options.requireWallet,
      })

      if (!auth.authenticated) {
        return applySecurityHeaders(auth.response!)
      }

      // Call handler with auth context
      try {
        const response = await handler(request, {
          userId: auth.userId,
          walletAddress: auth.walletAddress,
        })
        return applySecurityHeaders(response)
      } catch (error) {
        console.error('API handler error:', error)
        return applySecurityHeaders(
          NextResponse.json(
            { error: error instanceof Error ? error.message : 'Internal server error' },
            { status: 500 }
          )
        )
      }
    }

    // Call handler without auth
    try {
      const response = await handler(request, {})
      return applySecurityHeaders(response)
    } catch (error) {
      console.error('API handler error:', error)
      return applySecurityHeaders(
        NextResponse.json(
          { error: error instanceof Error ? error.message : 'Internal server error' },
          { status: 500 }
        )
      )
    }
  }
}


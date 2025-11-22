// Rate Limiting Middleware
// Production-grade rate limiting for API protection

import { NextRequest, NextResponse } from 'next/server'

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  message?: string // Error message
  skipSuccessfulRequests?: boolean // Don't count successful requests
  skipFailedRequests?: boolean // Don't count failed requests
}

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

/**
 * In-memory rate limit store
 * In production, use Redis for distributed rate limiting
 */
class RateLimitStore {
  private store: RateLimitStore = {}
  private cleanupInterval: NodeJS.Timeout

  constructor() {
    // Cleanup expired entries every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 60 * 1000)
  }

  get(key: string): { count: number; resetTime: number } | undefined {
    return this.store[key]
  }

  set(key: string, count: number, resetTime: number): void {
    this.store[key] = { count, resetTime }
  }

  increment(key: string): number {
    const entry = this.store[key]
    if (!entry) {
      return 1
    }
    entry.count++
    return entry.count
  }

  cleanup(): void {
    const now = Date.now()
    for (const key in this.store) {
      if (this.store[key].resetTime < now) {
        delete this.store[key]
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval)
    this.store = {}
  }
}

const rateLimitStore = new RateLimitStore()

/**
 * Get client identifier from request
 */
function getClientId(request: NextRequest): string {
  // Try to get user ID from header (if authenticated)
  const userId = request.headers.get('x-user-id')
  if (userId) {
    return `user:${userId}`
  }

  // Fallback to IP address
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown'
  return `ip:${ip}`
}

/**
 * Rate Limiter Middleware
 * 
 * Usage:
 * ```typescript
 * export async function POST(request: NextRequest) {
 *   const rateLimitResult = await rateLimiter(request, {
 *     windowMs: 60000, // 1 minute
 *     maxRequests: 100, // 100 requests per minute
 *   })
 *   
 *   if (rateLimitResult.limited) {
 *     return rateLimitResult.response
 *   }
 *   
 *   // Continue with request...
 * }
 * ```
 */
export async function rateLimiter(
  request: NextRequest,
  config: RateLimitConfig
): Promise<{
  limited: boolean
  response?: NextResponse
  remaining?: number
  resetTime?: number
}> {
  const clientId = getClientId(request)
  const now = Date.now()
  const windowMs = config.windowMs
  const maxRequests = config.maxRequests

  // Get or create rate limit entry
  let entry = rateLimitStore.get(clientId)

  if (!entry || entry.resetTime < now) {
    // Create new window
    entry = {
      count: 0,
      resetTime: now + windowMs,
    }
    rateLimitStore.set(clientId, entry.count, entry.resetTime)
  }

  // Increment request count
  const currentCount = rateLimitStore.increment(clientId)

  // Check if limit exceeded
  if (currentCount > maxRequests) {
    const response = NextResponse.json(
      {
        error: config.message || 'Too many requests, please try again later',
        retryAfter: Math.ceil((entry.resetTime - now) / 1000),
      },
      { status: 429 }
    )

    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', maxRequests.toString())
    response.headers.set('X-RateLimit-Remaining', '0')
    response.headers.set('X-RateLimit-Reset', entry.resetTime.toString())
    response.headers.set('Retry-After', Math.ceil((entry.resetTime - now) / 1000).toString())

    return {
      limited: true,
      response,
    }
  }

  // Request allowed
  const remaining = Math.max(0, maxRequests - currentCount)
  return {
    limited: false,
    remaining,
    resetTime: entry.resetTime,
  }
}

/**
 * Pre-configured rate limiters for different endpoint types
 */
export const rateLimiters = {
  // Public endpoints (markets, klines, etc.)
  public: (request: NextRequest) =>
    rateLimiter(request, {
      windowMs: 60000, // 1 minute
      maxRequests: 100, // 100 requests per minute
      message: 'Too many requests. Please slow down.',
    }),

  // Trading endpoints (orders, swaps)
  trading: (request: NextRequest) =>
    rateLimiter(request, {
      windowMs: 60000, // 1 minute
      maxRequests: 30, // 30 requests per minute
      message: 'Too many trading requests. Please slow down.',
    }),

  // Admin endpoints
  admin: (request: NextRequest) =>
    rateLimiter(request, {
      windowMs: 60000, // 1 minute
      maxRequests: 10, // 10 requests per minute
      message: 'Too many admin requests. Please slow down.',
    }),

  // Bridge endpoints
  bridge: (request: NextRequest) =>
    rateLimiter(request, {
      windowMs: 60000, // 1 minute
      maxRequests: 20, // 20 requests per minute
      message: 'Too many bridge requests. Please slow down.',
    }),
}


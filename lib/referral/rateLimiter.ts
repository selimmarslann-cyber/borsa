// Rate Limiter for Referral API
// Simple in-memory rate limiting (production: use Redis)

interface RateLimitEntry {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

// Rate limit configs
const RATE_LIMITS = {
  '/api/referral/register': { max: 5, window: 60000 }, // 5 per minute
  '/api/referral/influencer/apply': { max: 3, window: 3600000 }, // 3 per hour
  default: { max: 10, window: 60000 }, // 10 per minute
}

/**
 * Check rate limit for an IP + userId combination
 * Returns true if allowed, false if rate limited
 */
export function checkRateLimit(
  endpoint: string,
  identifier: string,
  customLimit?: { max: number; window: number }
): { allowed: boolean; remaining: number; resetAt: number } {
  const limit = customLimit || RATE_LIMITS[endpoint] || RATE_LIMITS.default
  const key = `${endpoint}:${identifier}`
  const now = Date.now()

  const entry = rateLimitStore.get(key)

  if (!entry || now >= entry.resetAt) {
    // Reset or create new entry
    const newEntry: RateLimitEntry = {
      count: 1,
      resetAt: now + limit.window,
    }
    rateLimitStore.set(key, newEntry)
    return {
      allowed: true,
      remaining: limit.max - 1,
      resetAt: newEntry.resetAt,
    }
  }

  if (entry.count >= limit.max) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
    }
  }

  // Increment count
  entry.count++
  rateLimitStore.set(key, entry)

  return {
    allowed: true,
    remaining: limit.max - entry.count,
    resetAt: entry.resetAt,
  }
}

/**
 * Get client IP from request
 */
export function getClientIP(request: Request): string {
  // Try various headers for IP
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }

  const realIP = request.headers.get('x-real-ip')
  if (realIP) {
    return realIP
  }

  // Fallback (in production, should always have IP from headers)
  return 'unknown'
}

/**
 * Clean up expired rate limit entries (call periodically)
 */
export function cleanupRateLimits(): void {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now >= entry.resetAt) {
      rateLimitStore.delete(key)
    }
  }
}

// Cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupRateLimits, 5 * 60 * 1000)
}


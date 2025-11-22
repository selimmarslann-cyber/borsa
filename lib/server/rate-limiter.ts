// Rate Limiter for API and WebSocket
// Protects against abuse and DDoS

interface RateLimitRule {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests in window
}

/**
 * Rate Limit Store Entry
 */
interface RateLimitEntry {
  count: number
  resetAt: number
}

/**
 * Rate Limiter
 * Simple in-memory rate limiter (production: use Redis)
 */
class RateLimiter {
  private limits = new Map<string, RateLimitEntry>()

  // Rate limit rules
  private readonly RULES: Record<string, RateLimitRule> = {
    'api.orders': { windowMs: 1000, maxRequests: 10 }, // 10 req/sec
    'api.markets': { windowMs: 1000, maxRequests: 50 }, // 50 req/sec
    'ws.connection': { windowMs: 60000, maxRequests: 5 }, // 5 connections/min per IP
  }

  /**
   * Check if request is allowed
   */
  isAllowed(key: string, rule: RateLimitRule): boolean {
    const entry = this.limits.get(key)

    if (!entry) {
      // First request
      this.limits.set(key, {
        count: 1,
        resetAt: Date.now() + rule.windowMs,
      })
      return true
    }

    // Check if window expired
    if (Date.now() > entry.resetAt) {
      // Reset window
      this.limits.set(key, {
        count: 1,
        resetAt: Date.now() + rule.windowMs,
      })
      return true
    }

    // Check if limit exceeded
    if (entry.count >= rule.maxRequests) {
      return false
    }

    // Increment count
    entry.count++
    return true
  }

  /**
   * Check rate limit for API endpoint
   */
  checkAPILimit(endpoint: string, identifier: string): { allowed: boolean; remaining: number; resetAt: number } {
    const ruleKey = endpoint.startsWith('/api/orders') ? 'api.orders' : 'api.markets'
    const rule = this.RULES[ruleKey]
    const key = `${ruleKey}:${identifier}`

    const entry = this.limits.get(key)
    const allowed = this.isAllowed(key, rule)

    if (!entry) {
      return {
        allowed: true,
        remaining: rule.maxRequests - 1,
        resetAt: Date.now() + rule.windowMs,
      }
    }

    return {
      allowed,
      remaining: Math.max(0, rule.maxRequests - entry.count),
      resetAt: entry.resetAt,
    }
  }

  /**
   * Check rate limit for WebSocket connection
   */
  checkWSLimit(ip: string): boolean {
    const rule = this.RULES['ws.connection']
    const key = `ws.connection:${ip}`

    return this.isAllowed(key, rule)
  }

  /**
   * Clean up expired entries
   */
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.limits.entries()) {
      if (now > entry.resetAt) {
        this.limits.delete(key)
      }
    }
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter()

// Cleanup interval (every minute)
setInterval(() => {
  rateLimiter.cleanup()
}, 60000)


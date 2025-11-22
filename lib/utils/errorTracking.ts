// Error Tracking System
// Production-grade error tracking (Sentry-like)

interface ErrorContext {
  userId?: string
  walletAddress?: string
  url?: string
  userAgent?: string
  timestamp: number
  [key: string]: any
}

interface ErrorEvent {
  message: string
  error: Error
  context: ErrorContext
  level: 'error' | 'warning' | 'info'
  tags?: Record<string, string>
}

class ErrorTracker {
  private errors: ErrorEvent[] = []
  private maxErrors = 100
  private onError?: (event: ErrorEvent) => void

  /**
   * Initialize error tracker
   */
  init(onError?: (event: ErrorEvent) => void): void {
    this.onError = onError

    // Global error handlers
    if (typeof window !== 'undefined') {
      window.addEventListener('error', (event) => {
        this.captureError(event.error || new Error(event.message), {
          url: event.filename,
          line: event.lineno,
          column: event.colno,
        })
      })

      window.addEventListener('unhandledrejection', (event) => {
        this.captureError(
          event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
          { type: 'unhandledrejection' }
        )
      })
    }
  }

  /**
   * Capture error
   */
  captureError(
    error: Error,
    context: Partial<ErrorContext> = {},
    level: 'error' | 'warning' | 'info' = 'error'
  ): void {
    const event: ErrorEvent = {
      message: error.message,
      error,
      context: {
        ...context,
        timestamp: Date.now(),
        stack: error.stack,
      },
      level,
    }

    // Add to local store
    this.errors.push(event)
    if (this.errors.length > this.maxErrors) {
      this.errors.shift()
    }

    // Call custom handler (e.g., send to Sentry)
    if (this.onError) {
      this.onError(event)
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[ErrorTracker] ${level.toUpperCase()}:`, error, context)
    }
  }

  /**
   * Capture message (non-error)
   */
  captureMessage(
    message: string,
    context: Partial<ErrorContext> = {},
    level: 'error' | 'warning' | 'info' = 'info'
  ): void {
    this.captureError(new Error(message), context, level)
  }

  /**
   * Get recent errors
   */
  getErrors(limit: number = 10): ErrorEvent[] {
    return this.errors.slice(-limit)
  }

  /**
   * Clear errors
   */
  clear(): void {
    this.errors = []
  }
}

// Singleton instance
export const errorTracker = new ErrorTracker()

/**
 * Initialize error tracking
 * Call this in app initialization
 */
export function initErrorTracking(onError?: (event: ErrorEvent) => void): void {
  errorTracker.init(onError)
}

/**
 * Capture error helper
 */
export function captureError(
  error: Error,
  context?: Partial<ErrorContext>
): void {
  errorTracker.captureError(error, context)
}

/**
 * Capture message helper
 */
export function captureMessage(
  message: string,
  context?: Partial<ErrorContext>,
  level?: 'error' | 'warning' | 'info'
): void {
  errorTracker.captureMessage(message, context, level)
}


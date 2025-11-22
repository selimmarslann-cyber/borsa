// Error Banner Component
// Non-blocking error display for data fetching hooks
// Shows last known good data while displaying error state

'use client'

import { useState } from 'react'
import { Button } from './Button'
import { logger } from '@/lib/utils/logger'

interface ErrorBannerProps {
  error: Error | string | null
  onRetry?: () => void
  message?: string
  className?: string
  dismissible?: boolean
}

/**
 * Error Banner Component
 * 
 * Displays non-blocking error messages for data fetching failures
 * Allows users to retry while continuing to show last known good data
 * 
 * Production Pattern: Graceful degradation with recovery option
 */
export function ErrorBanner({
  error,
  onRetry,
  message,
  className = '',
  dismissible = true,
}: ErrorBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (!error || dismissed) {
    return null
  }

  const errorMessage = typeof error === 'string' ? error : error.message
  const displayMessage = message || errorMessage || 'An error occurred'

  const handleRetry = () => {
    logger.info('ErrorBanner', 'Retry clicked', { error: errorMessage })
    if (onRetry) {
      onRetry()
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    logger.info('ErrorBanner', 'Error dismissed by user')
  }

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm ${className}`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <svg
          className="h-4 w-4 flex-shrink-0 text-danger"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span className="text-danger font-medium truncate">{displayMessage}</span>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRetry}
            className="text-danger hover:text-danger hover:bg-danger/20 h-7 px-2 text-xs"
          >
            Retry
          </Button>
        )}
        {dismissible && (
          <button
            onClick={handleDismiss}
            className="text-danger hover:text-danger/80 hover:bg-danger/20 rounded p-1 transition-colors"
            aria-label="Dismiss error"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}


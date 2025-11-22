// Error Banner Component
// Non-blocking error display with retry
// Shows errors without breaking the UI

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

interface ErrorBannerProps {
  error: Error | string | null
  onRetry?: () => void
  onDismiss?: () => void
  tag?: string
}

/**
 * Error Banner Component
 * 
 * Displays non-blocking error messages with retry option
 * Used for data fetching errors that don't break the UI
 * 
 * Production Pattern: Show errors without hiding last known good data
 */
export function ErrorBanner({
  error,
  onRetry,
  onDismiss,
  tag,
}: ErrorBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (!error || dismissed) {
    return null
  }

  const errorMessage =
    typeof error === 'string' ? error : error.message || 'An error occurred'

  const handleDismiss = () => {
    setDismissed(true)
    onDismiss?.()
  }

  return (
    <div
      className="border-l-4 border-danger bg-danger/10 px-4 py-3 text-sm"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            className="h-5 w-5 text-danger"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            {tag && <span className="font-semibold text-danger">[{tag}]</span>}
            <span className="ml-2 text-text-primary">{errorMessage}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onRetry && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRetry}
              className="text-xs"
            >
              Retry
            </Button>
          )}
          <button
            onClick={handleDismiss}
            className="text-text-muted hover:text-text-primary transition-colors"
            aria-label="Dismiss error"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}



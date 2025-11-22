'use client'

// Funding Countdown Component
// Shows time until next funding payment

import { useState, useEffect } from 'react'
import type { FundingRateInfo } from '@/types/perps'

interface FundingCountdownProps {
  fundingRate: FundingRateInfo
}

export function FundingCountdown({ fundingRate }: FundingCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0)

  useEffect(() => {
    if (!fundingRate.nextFundingTime) return

    const updateCountdown = () => {
      const now = Date.now()
      const next = fundingRate.nextFundingTime! * 1000
      const remaining = Math.max(0, Math.floor((next - now) / 1000))
      setTimeRemaining(remaining)
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [fundingRate.nextFundingTime])

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!fundingRate.nextFundingTime) {
    return null
  }

  return (
    <div className="rounded border border-border-subtle bg-bg-surfaceSoft p-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-text-muted">Next Funding</span>
        <span className="font-mono font-medium text-text-primary">
          {formatTime(timeRemaining)}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs">
        <span className="text-text-muted">Funding Rate:</span>
        <span
          className={`font-medium ${
            fundingRate.currentRate >= 0 ? 'text-accent-primary' : 'text-danger'
          }`}
        >
          {(fundingRate.currentRate * 100).toFixed(4)}%
        </span>
      </div>
    </div>
  )
}


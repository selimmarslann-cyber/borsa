'use client'

// Referral Hook
// Validates referral codes and fetches influencer data

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'

export interface InfluencerData {
  username: string
  tier: 'PRO' | 'PLATINUM' | 'GOLD' | 'SILVER'
  followers: number
  avatarUrl?: string
  code: string
}

export function useReferral() {
  const [referralCode, setReferralCode] = useState<string>('')
  const [influencerData, setInfluencerData] = useState<InfluencerData | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const searchParams = useSearchParams()

  // Auto-fill from URL ?ref= parameter
  useEffect(() => {
    const ref = searchParams?.get('ref')
    if (ref) {
      setReferralCode(ref)
      validateReferral(ref)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const validateReferral = useCallback(async (code: string): Promise<InfluencerData | null> => {
    if (!code || code.trim().length === 0) {
      setInfluencerData(null)
      setValidationError(null)
      return null
    }

    setIsValidating(true)
    setValidationError(null)

    try {
      const response = await fetch(`/api/referral/validate?code=${encodeURIComponent(code.trim())}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        setInfluencerData(null)
        setValidationError(data.error || 'Invalid referral code')
        return null
      }

      if (data.influencer) {
        const influencer: InfluencerData = {
          username: data.influencer.username || data.influencer.code,
          tier: data.influencer.tier || 'SILVER',
          followers: data.influencer.followers || 0,
          avatarUrl: data.influencer.avatarUrl,
          code: code.trim(),
        }
        setInfluencerData(influencer)
        setValidationError(null)
        return influencer
      } else {
        // Valid code but not an influencer
        setInfluencerData(null)
        setValidationError(null)
        return null
      }
    } catch (error: any) {
      console.error('Failed to validate referral:', error)
      setInfluencerData(null)
      setValidationError('Failed to validate referral code')
      return null
    } finally {
      setIsValidating(false)
    }
  }, [])

  const handleCodeChange = useCallback(
    (code: string) => {
      setReferralCode(code)
      // Debounce validation
      const timeoutId = setTimeout(() => {
        validateReferral(code)
      }, 500)
      return () => clearTimeout(timeoutId)
    },
    [validateReferral]
  )

  // Set referral code directly (for use in components)
  const setReferralCodeDirect = useCallback((code: string) => {
    setReferralCode(code)
    // Trigger validation
    validateReferral(code)
  }, [validateReferral])

  return {
    referralCode,
    setReferralCode: setReferralCodeDirect,
    influencerData,
    isValidating,
    validationError,
    validateReferral,
    hasInfluencer: Boolean(influencerData),
  }
}


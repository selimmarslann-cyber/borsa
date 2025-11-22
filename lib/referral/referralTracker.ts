// Referral Tracker
// Tracks referral code from URL and stores in localStorage

/**
 * Get referral code from URL parameters
 * Supports both ?ref=CODE and /r/CODE formats
 */
export function getReferralCodeFromURL(): string | null {
  if (typeof window === 'undefined') return null

  // Check ?ref=CODE
  const params = new URLSearchParams(window.location.search)
  const refParam = params.get('ref')
  if (refParam) {
    return refParam
  }

  // Check /r/CODE path
  const path = window.location.pathname
  const rMatch = path.match(/^\/r\/([a-zA-Z0-9]+)/)
  if (rMatch) {
    return rMatch[1]
  }

  return null
}

/**
 * Store pending referral code in localStorage
 */
export function storePendingReferralCode(code: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('nonex_pending_ref_code', code)
    // Set expiry (24 hours)
    localStorage.setItem('nonex_pending_ref_code_expiry', String(Date.now() + 24 * 60 * 60 * 1000))
  } catch (error) {
    console.error('Failed to store referral code:', error)
  }
}

/**
 * Get pending referral code from localStorage
 */
export function getPendingReferralCode(): string | null {
  if (typeof window === 'undefined') return null

  try {
    const code = localStorage.getItem('nonex_pending_ref_code')
    const expiry = localStorage.getItem('nonex_pending_ref_code_expiry')

    if (!code || !expiry) {
      return null
    }

    // Check if expired
    if (Date.now() > parseInt(expiry, 10)) {
      clearPendingReferralCode()
      return null
    }

    return code
  } catch (error) {
    console.error('Failed to get referral code:', error)
    return null
  }
}

/**
 * Clear pending referral code from localStorage
 */
export function clearPendingReferralCode(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem('nonex_pending_ref_code')
    localStorage.removeItem('nonex_pending_ref_code_expiry')
  } catch (error) {
    console.error('Failed to clear referral code:', error)
  }
}

/**
 * Initialize referral tracking
 * Call this on app load to capture referral codes from URL
 */
export function initializeReferralTracking(): void {
  if (typeof window === 'undefined') return

  // Check for referral code in URL
  const code = getReferralCodeFromURL()
  if (code) {
    storePendingReferralCode(code)
  }
}


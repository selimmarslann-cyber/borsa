'use client'

// Referral Tracker Component
// Tracks referral codes from URL and stores in localStorage
// Automatically registers referral when user connects wallet

import { useEffect } from 'react'
import {
  initializeReferralTracking,
  getPendingReferralCode,
  clearPendingReferralCode,
} from '@/lib/referral/referralTracker'

export function ReferralTracker() {
  useEffect(() => {
    // Initialize referral tracking on mount
    initializeReferralTracking()

    // Check if user connects wallet with pending referral code
    const checkWalletConnection = () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        window.ethereum.request({ method: 'eth_accounts' }).then((accounts: string[]) => {
          if (accounts.length > 0 && accounts[0]) {
            const pendingCode = getPendingReferralCode()
            if (pendingCode) {
              // Register referral
              fetch('/api/referral/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  walletAddress: accounts[0],
                  referralCode: pendingCode,
                }),
              })
                .then((res) => {
                  if (res.ok) {
                    return res.json()
                  }
                  throw new Error('Failed to register referral')
                })
                .then((data) => {
                  if (data.success && data.referralRegistered) {
                    console.log('Referral registered successfully')
                    clearPendingReferralCode()
                  }
                })
                .catch((error) => {
                  console.error('Failed to register referral:', error)
                })
            }
          }
        }).catch((error) => {
          console.error('Failed to get accounts:', error)
        })
      }
    }

    // Check on mount
    checkWalletConnection()

    // Listen for wallet connection
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', checkWalletConnection)
      return () => {
        window.ethereum?.removeListener('accountsChanged', checkWalletConnection)
      }
    }
  }, [])

  return null // This component doesn't render anything
}


'use client'

// Wallet Earnings Page

import { useState, useEffect } from 'react'
import { WalletLayout } from '@/components/wallet/WalletLayout'
import { WalletEarnings } from '@/components/wallet/WalletEarnings'
import type { WalletSummary } from '@/types/wallet'

export default function WalletEarnPage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [summary, setSummary] = useState<WalletSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setWalletAddress(accounts[0])
            fetchSummary(accounts[0])
          } else {
            setLoading(false)
          }
        })
        .catch(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const fetchSummary = async (wallet: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/wallet/summary?wallet=${wallet}`)
      const data = await res.json()
      if (data.summary) {
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Error fetching wallet summary:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <WalletLayout summaryData={summary} loading={loading}>
      <WalletEarnings summaryData={summary} walletAddress={walletAddress} />
    </WalletLayout>
  )
}


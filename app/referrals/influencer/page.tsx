'use client'

// Influencer Dashboard Page
// Special dashboard for approved influencers showing tier, downline, and earnings

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getReferralSummary } from '@/lib/referral/referralService'
import { getUserReferralRelations } from '@/lib/referral/referralService'
import { db } from '@/lib/db'
import type { ReferralSummary, ReferralTier } from '@/types/referral'

export default function InfluencerDashboardPage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [influencerCode, setInfluencerCode] = useState<{ code: string; tier: ReferralTier } | null>(null)
  const [relations, setRelations] = useState<{
    level1: any[]
    level2: any[]
    total: number
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setWalletAddress(accounts[0])
            fetchData(accounts[0])
          } else {
            setLoading(false)
          }
        })
    } else {
      setLoading(false)
    }
  }, [])

  const fetchData = async (wallet: string) => {
    setLoading(true)
    try {
      const user = db.getUserByWallet(wallet.toLowerCase())
      if (!user) {
        setLoading(false)
        return
      }

      // Check if user has influencer code
      const influencerCodes = db.getReferralCodesByUser(user.id, 'INFLUENCER')
      if (influencerCodes.length > 0) {
        setInfluencerCode({
          code: influencerCodes[0].code,
          tier: influencerCodes[0].tier,
        })
      }

      // Get summary
      const summaryData = await getReferralSummary(user.id)
      if (summaryData) {
        setSummary(summaryData)
      }

      // Get relations
      const relationsData = getUserReferralRelations(user.id)
      setRelations(relationsData)
    } catch (error) {
      console.error('Error fetching influencer data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading influencer dashboard...</div>
        </div>
      </div>
    )
  }

  if (!walletAddress) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <Card variant="surface" className="p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold">Connect Wallet</h1>
            <p className="text-text-muted">
              Connect your wallet to view your influencer dashboard.
            </p>
          </Card>
        </div>
      </div>
    )
  }

  if (!influencerCode) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <Card variant="surface" className="p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold">Not an Influencer</h1>
            <p className="mb-6 text-text-muted">
              You are not registered as an influencer. Apply to become one and unlock higher rewards!
            </p>
            <Button variant="primary" onClick={() => window.location.href = '/referrals/influencer-apply'}>
              Apply as Influencer
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const influencerLink = `${typeof window !== 'undefined' ? window.location.origin : ''}?ref=${influencerCode.code}`
  const tierMultipliers: Record<ReferralTier, number> = {
    STANDARD: 1.0,
    SILVER: 1.1,
    GOLD: 1.25,
    PLATINUM: 1.4,
    PRO: 1.5,
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Influencer Dashboard</h1>
          <p className="text-text-muted">Manage your influencer program and track earnings</p>
        </div>

        {/* Influencer Badge */}
        <Card variant="surface" className="p-6 mb-8 border-accent-primary/30 bg-accent-soft/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="mb-2 text-xl font-bold">Influencer Status</h2>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-accent-primary">Tier: {influencerCode.tier}</span>
                <span className="text-sm text-text-muted">
                  ({tierMultipliers[influencerCode.tier]}x multiplier)
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-text-muted mb-1">Your Influencer Link</div>
              <div className="font-mono text-sm bg-bg-surfaceSoft px-3 py-2 rounded border border-border-subtle">
                {influencerLink}
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        {summary && (
          <div className="grid gap-6 md:grid-cols-4 mb-8">
            <Card variant="surface" className="p-6">
              <div className="text-sm text-text-muted mb-2">Total Earnings</div>
              <div className="text-3xl font-bold text-accent-primary">
                ${summary.totalEarned.toFixed(2)}
              </div>
            </Card>

            <Card variant="surface" className="p-6">
              <div className="text-sm text-text-muted mb-2">Total Downline</div>
              <div className="text-3xl font-bold text-text-primary">
                {summary.level1Count + summary.level2Count}
              </div>
              <div className="text-xs text-text-muted mt-2">
                L1: {summary.level1Count} + L2: {summary.level2Count}
              </div>
            </Card>

            <Card variant="surface" className="p-6">
              <div className="text-sm text-text-muted mb-2">L1 Referrals</div>
              <div className="text-3xl font-bold text-text-primary">{summary.level1Count}</div>
            </Card>

            <Card variant="surface" className="p-6">
              <div className="text-sm text-text-muted mb-2">L2 Referrals</div>
              <div className="text-3xl font-bold text-text-primary">{summary.level2Count}</div>
            </Card>
          </div>
        )}

        {/* Tier Benefits */}
        <Card variant="surface" className="p-6 mb-8">
          <h2 className="mb-4 text-xl font-bold">Tier Benefits</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-lg border border-border-subtle bg-bg-surfaceSoft">
              <div className="font-semibold mb-2">Current Tier: {influencerCode.tier}</div>
              <div className="text-sm text-text-muted">
                You earn {tierMultipliers[influencerCode.tier]}x on all referral rewards
              </div>
            </div>
            <div className="p-4 rounded-lg border border-border-subtle bg-bg-surfaceSoft">
              <div className="font-semibold mb-2">Tier Multipliers</div>
              <div className="text-xs text-text-muted space-y-1">
                <div>STANDARD: 1.0x</div>
                <div>SILVER: 1.1x</div>
                <div>GOLD: 1.25x</div>
                <div>PLATINUM: 1.4x</div>
                <div>PRO: 1.5x</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Referrals Table */}
        {relations && relations.total > 0 && (
          <Card variant="surface" className="p-6">
            <h2 className="mb-4 text-xl font-bold">Your Downline</h2>
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full">
                <thead className="border-b border-border-medium">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                      Level
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                      Join Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...relations.level1, ...relations.level2].map((relation) => (
                    <tr
                      key={relation.id}
                      className="border-b border-border-subtle hover:bg-bg-surfaceSoft transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-sm">{relation.inviteeWallet}</td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                            relation.level === 1
                              ? 'bg-accent-soft text-accent-primary'
                              : 'bg-success-soft text-success'
                          }`}
                        >
                          L{relation.level}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-muted">
                        {new Date(relation.joinDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Note */}
        <Card variant="surfaceSoft" className="p-4 mt-8 border-warning/30 bg-warning-soft/10">
          <p className="text-sm text-text-muted">
            💡 <strong>Note:</strong> As an influencer, your earnings are calculated with tier multipliers.
            Monthly volume tracking and additional analytics coming soon.
          </p>
        </Card>
      </div>
    </div>
  )
}


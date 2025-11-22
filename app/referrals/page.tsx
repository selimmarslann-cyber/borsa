'use client'

// Referral Dashboard Page
// Shows referral link, earnings, and referral list

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import type { ReferralSummary, ReferralRelationDetail } from '@/types/referral'

export default function ReferralDashboardPage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [relations, setRelations] = useState<{
    level1: ReferralRelationDetail[]
    level2: ReferralRelationDetail[]
    total: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // Get wallet address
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
        .catch(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const fetchData = async (wallet: string) => {
    setLoading(true)
    try {
      // Fetch summary
      const summaryRes = await fetch(`/api/referral/summary?wallet=${wallet}`)
      const summaryData = await summaryRes.json()
      if (summaryData.summary) {
        setSummary(summaryData.summary)
      }

      // Fetch relations
      const relationsRes = await fetch(`/api/referral/relations?wallet=${wallet}`)
      const relationsData = await relationsRes.json()
      if (relationsData.relations) {
        setRelations(relationsData.relations)
      }
    } catch (error) {
      console.error('Error fetching referral data:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyReferralLink = () => {
    if (!summary) return

    const link = `${window.location.origin}?ref=${summary.code}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading referral dashboard...</div>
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
              Connect your wallet to view your referral dashboard and earnings.
            </p>
          </Card>
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <Card variant="surface" className="p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold">No Referral Data</h1>
            <p className="text-text-muted">
              Your referral code is being generated. Please refresh the page.
            </p>
          </Card>
        </div>
      </div>
    )
  }

  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : ''}?ref=${summary.code}`

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Referral Dashboard</h1>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card variant="surface" className="p-6">
            <div className="text-sm text-text-muted mb-2">Total Earnings</div>
            <div className="text-3xl font-bold text-accent-primary">
              ${summary.totalEarned.toFixed(2)}
            </div>
            <div className="text-xs text-text-muted mt-2">Across all tokens</div>
          </Card>

          <Card variant="surface" className="p-6">
            <div className="text-sm text-text-muted mb-2">Active L1 Referrals</div>
            <div className="text-3xl font-bold text-text-primary">{summary.level1Count}</div>
            <div className="text-xs text-text-muted mt-2">Direct referrals</div>
          </Card>

          <Card variant="surface" className="p-6">
            <div className="text-sm text-text-muted mb-2">Active L2 Referrals</div>
            <div className="text-3xl font-bold text-text-primary">{summary.level2Count}</div>
            <div className="text-xs text-text-muted mt-2">Second level</div>
          </Card>
        </div>

        {/* Referral Link */}
        <Card variant="surface" className="p-6 mb-8">
          <h2 className="mb-4 text-xl font-bold">Your Referral Link</h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 rounded-lg border border-border-medium bg-bg-surfaceSoft px-4 py-2 text-text-primary font-mono text-sm"
            />
            <Button variant="primary" onClick={copyReferralLink}>
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
          </div>
          <p className="text-sm text-text-muted mt-3">
            Share this link with friends. When they sign up and trade, you earn 5% of their trading
            fees (L1) or 1% (L2).
          </p>
        </Card>

        {/* Referrals Table */}
        {relations && relations.total > 0 && (
          <Card variant="surface" className="p-6 mb-8">
            <h2 className="mb-4 text-xl font-bold">Your Referrals</h2>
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

        {/* Earnings Breakdown */}
        {summary.balances && summary.balances.length > 0 && (
          <Card variant="surface" className="p-6">
            <h2 className="mb-4 text-xl font-bold">Earnings Breakdown</h2>
            <div className="space-y-3">
              {summary.balances.map((balance) => (
                <div
                  key={balance.tokenSymbol}
                  className="flex items-center justify-between p-4 rounded-lg border border-border-subtle bg-bg-surfaceSoft"
                >
                  <div>
                    <div className="font-semibold text-text-primary">{balance.tokenSymbol}</div>
                    <div className="text-xs text-text-muted">
                      Total Earned: {balance.totalEarned.toFixed(4)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-success">
                      {balance.currentBalance.toFixed(4)}
                    </div>
                    <div className="text-xs text-text-muted">Available</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 rounded-lg bg-warning-soft border border-warning/30">
              <p className="text-sm text-warning">
                ⚠️ Withdrawals coming soon. Your earnings are securely tracked and will be
                available for withdrawal in the next update.
              </p>
            </div>
          </Card>
        )}

        {/* Influencer Application CTA */}
        <Card variant="surface" className="p-6 mt-8 border-accent-primary/30 bg-accent-soft/5">
          <h2 className="mb-2 text-xl font-bold">Become an Influencer</h2>
          <p className="mb-4 text-text-muted">
            Have a large following? Apply to become an influencer and earn higher rewards (up to
            50% bonus).
          </p>
          <Button variant="outline" onClick={() => window.location.href = '/referrals/influencer-apply'}>
            Apply as Influencer
          </Button>
        </Card>
      </div>
    </div>
  )
}


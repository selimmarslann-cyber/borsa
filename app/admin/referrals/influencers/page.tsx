'use client'

// Admin Panel: Influencer Applications
// Approve/reject influencer applications and assign tiers

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import type { InfluencerApplication, ReferralTier } from '@/types/referral'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

interface InfluencerAppWithUser extends InfluencerApplication {
  userWallet?: string
  displayName?: string
}

export default function AdminInfluencersPage() {
  const [applications, setApplications] = useState<InfluencerAppWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'PENDING' | 'APPROVED' | 'REJECTED'>('all')

  useEffect(() => {
    fetchApplications()
  }, [filter])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      // In production, this would be an API call
      // For now, we'll simulate by getting from db
      const allApps = db.getAllInfluencerApplications(
        filter === 'all' ? undefined : filter
      )

      const appsWithUser = allApps.map((app) => {
        const user = db.getUserById(app.userId)
        return {
          ...app,
          userWallet: user?.walletAddress || 'Unknown',
          displayName: user?.displayName,
        }
      })

      setApplications(appsWithUser)
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (app: InfluencerAppWithUser, tier: ReferralTier) => {
    try {
      // Update application status
      db.updateInfluencerApplication(app.id, {
        status: 'APPROVED',
        decidedByAdminId: 'admin-1', // In production, use actual admin ID
      })

      // Create or update influencer referral code
      const existingCodes = db.getReferralCodesByUser(app.userId, 'INFLUENCER')
      if (existingCodes.length > 0) {
        // Update existing influencer code
        db.updateReferralCode(existingCodes[0].id, {
          tier,
        })
      } else {
        // Create new influencer code
        const userCodes = db.getReferralCodesByUser(app.userId, 'USER')
        if (userCodes.length > 0) {
          // Create influencer code based on user code
          db.createReferralCode({
            id: uuidv4(),
            code: `influencer-${userCodes[0].code}`,
            ownerUserId: app.userId,
            type: 'INFLUENCER',
            tier,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
        }
      }

      alert(`Application approved! Tier: ${tier}`)
      fetchApplications()
    } catch (error) {
      console.error('Error approving application:', error)
      alert('Failed to approve application')
    }
  }

  const handleReject = async (app: InfluencerAppWithUser) => {
    if (!confirm(`Reject application from ${app.userWallet}?`)) {
      return
    }

    try {
      db.updateInfluencerApplication(app.id, {
        status: 'REJECTED',
        decidedByAdminId: 'admin-1',
      })

      alert('Application rejected')
      fetchApplications()
    } catch (error) {
      console.error('Error rejecting application:', error)
      alert('Failed to reject application')
    }
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Influencer Applications</h1>
          <div className="flex gap-2">
            {(['all', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f.charAt(0) + f.slice(1).toLowerCase()}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <Card variant="surface" className="p-8 text-center">
            Loading applications...
          </Card>
        ) : applications.length === 0 ? (
          <Card variant="surface" className="p-8 text-center">
            <p className="text-text-muted">No applications found</p>
          </Card>
        ) : (
          <Card variant="surface" className="overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full">
                <thead className="border-b border-border-medium bg-bg-surfaceSoft/50">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                      Wallet
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                      Socials
                    </th>
                    <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                      Followers
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr
                      key={app.id}
                      className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="font-mono text-sm">
                          {app.userWallet?.substring(0, 8)}...
                          {app.userWallet?.substring(36)}
                        </div>
                        {app.displayName && (
                          <div className="text-xs text-text-muted">{app.displayName}</div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="space-y-1 text-xs">
                          {app.socials.twitter && (
                            <div>Twitter: {app.socials.twitter}</div>
                          )}
                          {app.socials.youtube && (
                            <div>YouTube: {app.socials.youtube.substring(0, 30)}...</div>
                          )}
                          {app.socials.tiktok && (
                            <div>TikTok: {app.socials.tiktok}</div>
                          )}
                          {app.socials.telegram && (
                            <div>Telegram: {app.socials.telegram}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold">
                        {app.followersApprox.toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                            app.status === 'APPROVED'
                              ? 'bg-success-soft text-success'
                              : app.status === 'REJECTED'
                              ? 'bg-danger-soft text-danger'
                              : 'bg-warning-soft text-warning'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-text-muted">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        {app.status === 'PENDING' && (
                          <div className="flex items-center gap-2">
                            <select
                              id={`tier-${app.id}`}
                              className="rounded border border-border-medium bg-bg-surface px-2 py-1 text-xs text-text-primary"
                              defaultValue="GOLD"
                            >
                              <option value="STANDARD">STANDARD</option>
                              <option value="SILVER">SILVER</option>
                              <option value="GOLD">GOLD</option>
                              <option value="PLATINUM">PLATINUM</option>
                              <option value="PRO">PRO</option>
                            </select>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                const select = document.getElementById(
                                  `tier-${app.id}`
                                ) as HTMLSelectElement
                                handleApprove(app, select.value as ReferralTier)
                              }}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleReject(app)}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                        {app.status === 'APPROVED' && (
                          <span className="text-xs text-success">Approved</span>
                        )}
                        {app.status === 'REJECTED' && (
                          <span className="text-xs text-danger">Rejected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}


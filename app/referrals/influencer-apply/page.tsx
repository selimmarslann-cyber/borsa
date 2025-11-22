'use client'

// Influencer Application Page
// Form for users to apply as influencers

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'

export default function InfluencerApplyPage() {
  const router = useRouter()
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [formData, setFormData] = useState({
    twitter: '',
    youtube: '',
    tiktok: '',
    telegram: '',
    instagram: '',
    followersApprox: '',
    note: '',
  })

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setWalletAddress(accounts[0])
          }
        })
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!walletAddress) {
      alert('Please connect your wallet first')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/referral/influencer/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress,
          socials: {
            twitter: formData.twitter || undefined,
            youtube: formData.youtube || undefined,
            tiktok: formData.tiktok || undefined,
            telegram: formData.telegram || undefined,
            instagram: formData.instagram || undefined,
          },
          followersApprox: parseInt(formData.followersApprox) || 0,
          note: formData.note || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit application')
      }

      setSubmitted(true)
      setTimeout(() => {
        router.push('/referrals')
      }, 2000)
    } catch (error: any) {
      alert(error.message || 'Failed to submit application')
    } finally {
      setLoading(false)
    }
  }

  if (!walletAddress) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <Card variant="surface" className="p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold">Connect Wallet</h1>
            <p className="text-text-muted">Please connect your wallet to apply as an influencer.</p>
          </Card>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-8">
          <Card variant="surface" className="p-8 text-center">
            <div className="mb-4 text-6xl">✅</div>
            <h1 className="mb-4 text-2xl font-bold">Application Submitted!</h1>
            <p className="text-text-muted">
              Your influencer application has been submitted. We&apos;ll review it and get back to you
              soon.
            </p>
            <p className="mt-4 text-sm text-text-muted">Redirecting to referral dashboard...</p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="mb-8 text-3xl font-bold">Apply as Influencer</h1>

        <Card variant="surface" className="p-6 mb-6 border-accent-primary/30 bg-accent-soft/5">
          <h2 className="mb-2 text-lg font-bold">Influencer Benefits</h2>
          <ul className="space-y-2 text-sm text-text-muted">
            <li>• Higher referral rewards (up to 50% bonus based on tier)</li>
            <li>• PRO tier access with maximum multipliers</li>
            <li>• Custom referral link and branding</li>
            <li>• Priority support</li>
          </ul>
        </Card>

        <Card variant="surface" className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                Twitter/X Handle
              </label>
              <input
                type="text"
                value={formData.twitter}
                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                placeholder="@username"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                YouTube Channel
              </label>
              <input
                type="text"
                value={formData.youtube}
                onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                placeholder="Channel URL"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                TikTok Handle
              </label>
              <input
                type="text"
                value={formData.tiktok}
                onChange={(e) => setFormData({ ...formData, tiktok: e.target.value })}
                placeholder="@username"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                Telegram Channel/Group
              </label>
              <input
                type="text"
                value={formData.telegram}
                onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                placeholder="@channel"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                Instagram Handle
              </label>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="@username"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                Approximate Total Followers
              </label>
              <input
                type="number"
                value={formData.followersApprox}
                onChange={(e) => setFormData({ ...formData, followersApprox: e.target.value })}
                placeholder="10000"
                min="0"
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-text-secondary">
                Additional Notes (Optional)
              </label>
              <textarea
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="Tell us about your community and why you'd like to be an influencer..."
                rows={4}
                className="w-full rounded-lg border border-border-medium bg-bg-surface px-4 py-2 text-text-primary focus-ring"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading || !formData.followersApprox}
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}


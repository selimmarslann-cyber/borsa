// Listing Request Page
// Token listing application form

'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function ListingPage() {
  const [formData, setFormData] = useState({
    projectName: '',
    tokenSymbol: '',
    tokenAddress: '',
    chains: [] as string[],
    website: '',
    twitter: '',
    telegram: '',
    contactEmail: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const chains = ['ethereum', 'bsc', 'polygon', 'arbitrum', 'optimism', 'base', 'zksync-era']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const res = await fetch('/api/listing/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setSubmitted(true)
        setFormData({
          projectName: '',
          tokenSymbol: '',
          tokenAddress: '',
          chains: [],
          website: '',
          twitter: '',
          telegram: '',
          contactEmail: '',
          message: '',
        })
      }
    } catch (error) {
      console.error('Error submitting listing request:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bg-main text-text-primary">
        <div className="container mx-auto px-4 py-20">
          <Card variant="surface" className="mx-auto max-w-md p-8 text-center">
            <div className="mb-4 text-4xl">✓</div>
            <h2 className="mb-2 text-2xl font-bold">Thank You!</h2>
            <p className="text-text-muted">
              Your listing request has been submitted. We&apos;ll review it and get back to you soon.
            </p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">List Your Token</h1>

        <Card variant="surface" className="mx-auto max-w-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium">Project Name *</label>
              <input
                type="text"
                required
                value={formData.projectName}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Token Symbol *</label>
              <input
                type="text"
                required
                value={formData.tokenSymbol}
                onChange={(e) => setFormData({ ...formData, tokenSymbol: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Token Address *</label>
              <input
                type="text"
                required
                value={formData.tokenAddress}
                onChange={(e) => setFormData({ ...formData, tokenAddress: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
                placeholder="0x..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Supported Chains *</label>
              <div className="flex flex-wrap gap-2">
                {chains.map((chain) => (
                  <label key={chain} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.chains.includes(chain)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, chains: [...formData.chains, chain] })
                        } else {
                          setFormData({ ...formData, chains: formData.chains.filter((c) => c !== chain) })
                        }
                      }}
                      className="rounded border-border-subtle"
                    />
                    <span className="text-sm capitalize">{chain.replace('-', ' ')}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Twitter</label>
              <input
                type="text"
                value={formData.twitter}
                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
                placeholder="@username"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Telegram</label>
              <input
                type="text"
                value={formData.telegram}
                onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Contact Email *</label>
              <input
                type="email"
                required
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full">
              {submitting ? 'Submitting...' : 'Submit Listing Request'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}


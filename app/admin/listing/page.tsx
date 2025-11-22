// Admin Listing Management Page
// View and manage token listing requests

'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface Listing {
  id: string
  projectName: string
  tokenSymbol: string
  tokenAddress: string
  chains: string[]
  contactEmail: string
  status: 'new' | 'reviewing' | 'approved' | 'rejected'
  submittedAt: number
}

export default function AdminListingPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchListings()
  }, [])

  const fetchListings = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/listings')
      const data = await res.json()
      setListings(data.listings || [])
    } catch (error) {
      console.error('Error fetching listings:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, status: Listing['status']) => {
    try {
      const res = await fetch('/api/admin/listings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })

      if (res.ok) {
        fetchListings()
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const getStatusColor = (status: Listing['status']) => {
    switch (status) {
      case 'new':
        return 'bg-blue-500'
      case 'reviewing':
        return 'bg-yellow-500'
      case 'approved':
        return 'bg-green-500'
      case 'rejected':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">Listing Requests</h1>

        <Card variant="surface" className="overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-text-muted">Loading...</div>
          ) : listings.length === 0 ? (
            <div className="p-8 text-center text-text-muted">No listing requests</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border-subtle bg-bg-surfaceSoft">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium">Project</th>
                    <th className="px-4 py-3 text-left text-xs font-medium">Token</th>
                    <th className="px-4 py-3 text-left text-xs font-medium">Chains</th>
                    <th className="px-4 py-3 text-left text-xs font-medium">Email</th>
                    <th className="px-4 py-3 text-center text-xs font-medium">Status</th>
                    <th className="px-4 py-3 text-center text-xs font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing.id} className="border-b border-border-subtle hover:bg-bg-surfaceSoft">
                      <td className="px-4 py-3">{listing.projectName}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{listing.tokenSymbol}</div>
                        <div className="text-xs text-text-muted">{listing.tokenAddress.slice(0, 10)}...</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{listing.chains.join(', ')}</td>
                      <td className="px-4 py-3 text-sm">{listing.contactEmail}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block rounded-full px-2 py-1 text-xs text-white ${getStatusColor(listing.status)}`}>
                          {listing.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 justify-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStatus(listing.id, 'reviewing')}
                            disabled={listing.status === 'reviewing'}
                          >
                            Review
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => updateStatus(listing.id, 'approved')}
                            disabled={listing.status === 'approved'}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => updateStatus(listing.id, 'rejected')}
                            disabled={listing.status === 'rejected'}
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}


'use client'

// Wallet Referrals Component
// Shows referral program details and list

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import type { ReferralSummary, ReferralListItem } from '@/types/wallet'

interface WalletReferralsProps {
  walletAddress: string | null
}

export function WalletReferrals({ walletAddress }: WalletReferralsProps) {
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [referralList, setReferralList] = useState<ReferralListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (walletAddress) {
      fetchData()
    } else {
      setLoading(false)
    }
  }, [walletAddress])

  const fetchData = async () => {
    if (!walletAddress) return
    setLoading(true)
    try {
      // Fetch summary
      const summaryRes = await fetch(`/api/referral/summary?wallet=${walletAddress}`)
      const summaryData = await summaryRes.json()
      if (summaryData.summary) {
        setSummary(summaryData.summary)
      }

      // Fetch detailed list
      const listRes = await fetch(`/api/referral/list?wallet=${walletAddress}`)
      const listData = await listRes.json()
      if (listData.referrals) {
        setReferralList(listData.referrals)
      }
    } catch (error) {
      console.error('Error fetching referral data:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyReferralLink = () => {
    if (!summary) return

    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}?ref=${summary.code}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!walletAddress) {
    return (
      <div className="text-center py-12">
        <p className="text-text-muted">Cüzdanınızı bağlayın</p>
      </div>
    )
  }

  if (loading) {
    return <div className="text-center py-12 text-text-muted">Loading...</div>
  }

  if (!summary) {
    return (
      <div className="text-center py-12 text-text-muted">
        Referral verisi bulunamadı. Önce cüzdanınızı bağlayın.
      </div>
    )
  }

  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : ''}?ref=${summary.code}`

  return (
    <div className="space-y-6">
      {/* Referral Program Card */}
      <Card variant="surface" className="p-6 border-border-medium">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Referans Programım</h2>
          <Button variant="outline" size="sm" onClick={() => window.location.href = '/referrals/influencer-apply'}>
            Fenomen Ol
          </Button>
        </div>
        <div className="mb-4">
          <div className="mb-2 text-sm font-semibold text-text-muted">Referral Link</div>
          <div className="flex gap-3">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 rounded-lg border border-border-medium bg-bg-surfaceSoft px-4 py-2 text-text-primary font-mono text-sm focus-ring"
            />
            <Button variant="primary" onClick={copyReferralLink}>
              {copied ? 'Kopyalandı!' : 'Kopyala'}
            </Button>
          </div>
        </div>
        <div className="text-sm text-text-muted">
          Mevcut seviye: <span className="font-semibold text-text-primary">{summary.programLevel || 'Standard'}</span> • 
          Getirdiğin kullanıcı sayısı: <span className="font-semibold text-text-primary">{summary.level1Count}</span> • 
          Aktif L2: <span className="font-semibold text-text-primary">{summary.level2Count}</span>
        </div>
      </Card>

      {/* Earnings Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            L1 Kullanıcılarından Kazanç
          </div>
          <div className="text-2xl font-bold text-accent-primary">
            +${((summary.totalEarned || 0) * 0.82).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="mt-2 text-xs text-text-muted">L1: Direkt davet ettiklerin</div>
        </Card>

        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            L2 Kullanıcılarından Kazanç
          </div>
          <div className="text-2xl font-bold text-success">
            +${((summary.totalEarned || 0) * 0.18).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="mt-2 text-xs text-text-muted">
            L2: Senin davet ettiklerinin davet ettikleri
          </div>
        </Card>
      </div>

      {/* Referral List */}
      {referralList.length > 0 ? (
        <Card variant="surface" className="p-6 border-border-medium">
          <h2 className="mb-4 text-xl font-bold">Referans Listesi</h2>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead className="border-b border-border-medium bg-bg-surfaceSoft/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Kullanıcı
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                    Seviye
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Katılma Tarihi
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                    Toplam İşlem (USD)
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                    Sana Kazandırdığı (USD)
                  </th>
                </tr>
              </thead>
              <tbody>
                {referralList.map((ref, index) => (
                  <tr
                    key={index}
                    className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-sm">{ref.addressMasked}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                          ref.level === 1
                            ? 'bg-accent-soft text-accent-primary'
                            : 'bg-success-soft text-success'
                        }`}
                      >
                        L{ref.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted">
                      {new Date(ref.joinedAt).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-text-primary">
                      ${ref.totalVolumeUsd.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-success">
                      +${ref.yourEarningsUsd.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card variant="surface" className="p-6 border-border-medium text-center">
          <p className="text-text-muted">Henüz referral bulunmuyor</p>
        </Card>
      )}
    </div>
  )
}


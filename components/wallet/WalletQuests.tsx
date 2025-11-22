'use client'

// Wallet Quests Component
// Shows quests and rewards

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import type { QuestsData, Quest } from '@/types/wallet'

interface WalletQuestsProps {
  walletAddress: string | null
  summaryData?: {
    questStats: {
      completedCount: number
      pendingCount: number
      questEarningsUsd: number
    }
  } | null
}

export function WalletQuests({ walletAddress, summaryData }: WalletQuestsProps) {
  const [questsData, setQuestsData] = useState<QuestsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (walletAddress) {
      fetchQuests()
    } else {
      setLoading(false)
    }
  }, [walletAddress])

  const fetchQuests = async () => {
    if (!walletAddress) return
    setLoading(true)
    try {
      const res = await fetch(`/api/wallet/quests?wallet=${walletAddress}`)
      const data = await res.json()
      if (data.quests) {
        setQuestsData(data)
      }
    } catch (error) {
      console.error('Error fetching quests:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!walletAddress) {
    return (
      <div className="text-center py-12">
        <p className="text-text-muted">Cüzdanınızı bağlayın</p>
      </div>
    )
  }

  const getStatusBadge = (status: Quest['status']) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success border border-success/30">
            <span>✓</span> Tamamlandı
          </span>
        )
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-primary border border-accent-primary/30">
            Devam ediyor
          </span>
        )
      case 'LOCKED':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-bg-surfaceSoft px-3 py-1 text-xs font-semibold text-text-muted border border-border-subtle">
            🔒 Kilitli
          </span>
        )
    }
  }

  const questsSummary = questsData?.summary || summaryData?.questStats || {
    completedCount: 0,
    pendingCount: 0,
    questEarningsUsd: 0,
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            Tamamlanan Görevler
          </div>
          <div className="text-3xl font-bold text-success">{questsSummary.completedCount}</div>
        </Card>

        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            Aktif Görevler
          </div>
          <div className="text-3xl font-bold text-accent-primary">{questsSummary.pendingCount}</div>
        </Card>

        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            Görev Ödülleri
          </div>
          <div className="text-3xl font-bold text-success">
            +${questsSummary.questEarningsUsd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </Card>
      </div>

      {/* Quests List */}
      {loading ? (
        <div className="text-center py-12 text-text-muted">Loading...</div>
      ) : questsData && questsData.quests.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {questsData.quests.map((quest) => (
            <Card
              key={quest.id}
              variant="surface"
              className={`p-6 border-border-medium ${
                quest.status === 'COMPLETED' ? 'border-success/30 bg-success-soft/5' : ''
              }`}
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="mb-2 text-lg font-bold text-text-primary">{quest.title}</h3>
                  <p className="mb-3 text-sm text-text-muted">{quest.description}</p>
                  {quest.progress && (
                    <div className="mb-3">
                      <div className="mb-1 flex items-center justify-between text-xs text-text-muted">
                        <span>İlerleme</span>
                        <span>
                          {quest.progress.current} / {quest.progress.target}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-bg-surfaceSoft">
                        <div
                          className="h-full bg-gradient-to-r from-accent-primary to-accent-hover transition-all duration-300"
                          style={{
                            width: `${Math.min((quest.progress.current / quest.progress.target) * 100, 100)}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
                {quest.status === 'COMPLETED' && (
                  <div className="ml-4 text-2xl">✓</div>
                )}
              </div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <span className="rounded-md border border-warning/30 bg-warning-soft/20 px-2 py-1 text-xs font-semibold text-warning">
                    {quest.rewardLabel}
                  </span>
                </div>
                {getStatusBadge(quest.status)}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card variant="surface" className="p-8 text-center border-border-medium">
          <p className="text-text-muted">Görev bulunamadı</p>
        </Card>
      )}
    </div>
  )
}


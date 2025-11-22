'use client'

// Wallet Earnings Component
// Shows earnings breakdown and history

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import type { EarningsHistory, WalletSummary } from '@/types/wallet'

interface WalletEarningsProps {
  summaryData?: WalletSummary | null
  walletAddress: string | null
}

export function WalletEarnings({ summaryData, walletAddress }: WalletEarningsProps) {
  const [history, setHistory] = useState<EarningsHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'7' | '30' | 'all'>('30')

  useEffect(() => {
    if (walletAddress) {
      fetchHistory()
    } else {
      setLoading(false)
    }
  }, [walletAddress, period])

  const fetchHistory = async () => {
    if (!walletAddress) return
    setLoading(true)
    try {
      const res = await fetch(`/api/wallet/earnings-history?wallet=${walletAddress}&period=${period}`)
      const data = await res.json()
      if (data.history) {
        setHistory(data.history)
      }
    } catch (error) {
      console.error('Error fetching earnings history:', error)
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

  const referralEarnings = summaryData?.referralStats.totalReferralEarningsUsd || 0
  const cashbackAndQuests = (summaryData?.cashbackStats.totalCashbackUsd || 0) + (summaryData?.questStats.questEarningsUsd || 0)

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            Toplam Kazanç
          </div>
          <div className="text-3xl font-bold text-success">
            +${summaryData?.totalEarningsUsd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) || '0.00'}
          </div>
        </Card>

        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            Referral Geliri
          </div>
          <div className="text-3xl font-bold text-accent-primary">
            +${referralEarnings.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </Card>

        <Card variant="surface" className="p-6 border-border-medium">
          <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
            İşlem İadesi + Görev Ödülleri
          </div>
          <div className="text-3xl font-bold text-success">
            +${cashbackAndQuests.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </Card>
      </div>

      {/* Earnings Breakdown */}
      <Card variant="surface" className="p-6 border-border-medium">
        <h2 className="mb-4 text-xl font-bold">Bugüne kadar NONEX&apos;ten ne kazandım?</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-surfaceSoft p-4">
            <div>
              <div className="font-semibold text-text-primary">Referral Geliri</div>
              <div className="text-sm text-text-muted">
                Davet ettiğin kullanıcıların ödediği komisyonlardan sana düşen pay.
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-accent-primary">
                +${referralEarnings.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-surfaceSoft p-4">
            <div>
              <div className="font-semibold text-text-primary">İşlem İadesi</div>
              <div className="text-sm text-text-muted">
                Yaptığın işlemler için aldığın komisyon iade oranı.
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-success">
                +${(summaryData?.cashbackStats.totalCashbackUsd || 0).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-surfaceSoft p-4">
            <div>
              <div className="font-semibold text-text-primary">Görev & Kampanya Ödülleri</div>
              <div className="text-sm text-text-muted">
                Görevleri tamamlayarak kazandığın ekstra bonuslar.
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-success">
                +${(summaryData?.questStats.questEarningsUsd || 0).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Earnings History */}
      <Card variant="surface" className="p-6 border-border-medium">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Kazanç Zaman Çizelgesi</h2>
          <div className="flex gap-2">
            {(['7', '30', 'all'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  period === p
                    ? 'border-accent-primary bg-accent-soft/20 text-accent-primary'
                    : 'border-border-medium bg-bg-surface text-text-muted hover:border-border-accent hover:text-text-primary'
                }`}
              >
                {p === '7' ? 'Son 7 gün' : p === '30' ? '30 gün' : 'Tümü'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-text-muted">Loading...</div>
        ) : history.length === 0 ? (
          <div className="py-8 text-center text-text-muted">Kazanç geçmişi bulunamadı</div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead className="border-b border-border-medium bg-bg-surfaceSoft/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Tarih
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Kaynak
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Açıklama
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                    Tutar (USD)
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, index) => (
                  <tr
                    key={index}
                    className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-text-muted">
                      {new Date(item.date).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-bg-surfaceSoft border border-border-subtle">
                        {item.source}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{item.description}</td>
                    <td className="px-4 py-3 text-right font-semibold text-success">
                      +${item.amountUsd.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}


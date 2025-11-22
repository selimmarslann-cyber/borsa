'use client'

// Wallet Layout Component
// Common layout for all /wallet pages with summary cards and tabs

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import type { WalletTab, WalletSummary, ProgramLevel } from '@/types/wallet'

interface WalletLayoutProps {
  children: ReactNode
  summaryData?: WalletSummary | null
  loading?: boolean
}

export function WalletLayout({ children, summaryData, loading }: WalletLayoutProps) {
  const pathname = usePathname()
  
  const getActiveTab = (): WalletTab => {
    if (pathname === '/wallet' || pathname === '/wallet/spot') return 'spot'
    if (pathname === '/wallet/earn') return 'earn'
    if (pathname === '/wallet/referrals') return 'referrals'
    if (pathname === '/wallet/quests') return 'quests'
    return 'spot'
  }

  const activeTab = getActiveTab()

  const programLevelColors: Record<ProgramLevel, string> = {
    Standard: 'text-text-muted',
    Silver: 'text-gray-400',
    Gold: 'text-warning',
    Platinum: 'text-accent-primary',
    Pro: 'text-accent-primary',
  }

  const tabs: Array<{ id: WalletTab; label: string; href: string }> = [
    { id: 'spot', label: 'Spot', href: '/wallet' },
    { id: 'earn', label: 'Kazançlarım', href: '/wallet/earn' },
    { id: 'referrals', label: 'Referanslarım', href: '/wallet/referrals' },
    { id: 'quests', label: 'Görevler & Bonus', href: '/wallet/quests' },
  ]

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-extrabold">Wallet</h1>
          <p className="text-text-muted">Cüzdanınız ve Kazançlarınız</p>
        </div>

        {/* Banner */}
        <Card variant="surface" className="mb-8 border-accent-primary/20 bg-accent-soft/5 p-6">
          <div className="mb-3 text-lg font-semibold text-text-primary">
            NONEX&apos;te paranı borsaya yatırmazsın, yine de borsadan kazanırsın.
          </div>
          <ul className="space-y-1 text-sm text-text-muted">
            <li>• İşlemlerinden komisyon iadesi al</li>
            <li>• Getirdiğin kullanıcıların fee&apos;sinden pay kazan</li>
            <li>• Görevleri tamamla, ekstra bonusları topla</li>
          </ul>
        </Card>

        {/* Summary Cards */}
        {loading ? (
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} variant="surface" className="p-6">
                <div className="h-20 animate-pulse rounded bg-bg-surfaceSoft"></div>
              </Card>
            ))}
          </div>
        ) : summaryData ? (
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            {/* Total Portfolio */}
            <Card variant="surface" className="p-6 hover-lift border-border-medium">
              <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
                Toplam Portföy Değeri
              </div>
              <div className="text-3xl font-bold text-text-primary">
                ${summaryData.totalPortfolioUsd.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="mt-2 text-xs text-text-muted">On-chain balance</div>
            </Card>

            {/* Total Earnings */}
            <Card variant="surface" className="p-6 hover-lift border-border-medium">
              <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
                NONEX&apos;ten Kazancım
              </div>
              <div className="text-3xl font-bold text-success">
                +${summaryData.totalEarningsUsd.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="mt-2 text-xs text-text-muted">
                Referral + Cashback + Quests
              </div>
            </Card>

            {/* Program Level */}
            <Card variant="surface" className="p-6 hover-lift border-border-medium">
              <div className="mb-2 text-sm font-semibold text-text-muted uppercase tracking-wider">
                Program Seviyesi
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-3xl font-bold ${programLevelColors[summaryData.programLevel]}`}
                >
                  {summaryData.programLevel}
                </span>
                <span className="rounded-full border border-border-medium bg-bg-surfaceSoft px-3 py-1 text-xs font-semibold">
                  {summaryData.programLevel}
                </span>
              </div>
              <div className="mt-2 text-xs text-text-muted">
                {summaryData.programLevel === 'Pro' && 'Maximum benefits'}
                {summaryData.programLevel === 'Platinum' && 'Premium tier'}
                {summaryData.programLevel === 'Gold' && 'Advanced tier'}
                {summaryData.programLevel === 'Silver' && 'Intermediate tier'}
                {summaryData.programLevel === 'Standard' && 'Entry tier'}
              </div>
            </Card>
          </div>
        ) : null}

        {/* Tabs Navigation */}
        <div className="mb-6 flex gap-1 border-b border-border-medium">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`relative px-6 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {tab.label}
                {isActive && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
            )
          })}
        </div>

        {/* Content */}
        {children}

        {/* Non-Custodial Disclaimer */}
        <Card variant="surfaceSoft" className="mt-8 border-border-subtle p-4">
          <p className="text-xs text-text-muted leading-relaxed">
            <strong className="text-text-secondary">ℹ️ Non-Custodial:</strong> NONEX non-custodial
            çalışır. Tüm varlıkların kendi cüzdanındadır, biz sadece on-chain veriyi okuyup
            gösteriyoruz. Kazançların &quot;fee share balance&quot; olarak tutulur; çekim özelliği ileride
            eklenecektir.
          </p>
        </Card>
      </div>
    </div>
  )
}


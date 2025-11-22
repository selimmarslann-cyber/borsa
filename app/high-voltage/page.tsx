// High Voltage Page
// High risk / high reward token scanner across all chains

'use client'

import { useState } from 'react'
import { Tabs, Tab } from '@/components/ui/Tabs'
import type { HighVoltageTab } from '@/types/highVoltage'
import { HighVoltageOverview } from '@/components/highVoltage/HighVoltageOverview'
import { HighVoltageScanner } from '@/components/highVoltage/HighVoltageScanner'
import { HighVoltageSolanaTab } from '@/components/highVoltage/HighVoltageSolanaTab'
import { HighVoltageNewTab } from '@/components/highVoltage/HighVoltageNewTab'
import { HighVoltageAIPicks } from '@/components/highVoltage/HighVoltageAIPicks'
import { HighVoltageLeaderboard } from '@/components/highVoltage/HighVoltageLeaderboard'

export default function HighVoltagePage() {
  const [activeTab, setActiveTab] = useState<HighVoltageTab>('overview')

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 sm:px-6 py-6 md:py-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="mb-2 text-3xl md:text-4xl font-extrabold text-text-primary">High Voltage</h1>
              <p className="text-base md:text-lg text-text-muted">
                High risk / high reward tokens across all supported chains.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-accent-soft/20 text-accent-primary border border-accent-primary/30">
                Experimental · For advanced traders
              </span>
            </div>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="mb-6">
          <Tabs activeTab={activeTab} onChange={(tab) => setActiveTab(tab as HighVoltageTab)}>
            <Tab value="overview" label="Overview" />
            <Tab value="scanner" label="All Chains Scanner" />
            <Tab value="solana" label="Solana Degens" />
            <Tab value="new" label="New Today" />
            <Tab value="ai-picks" label="AI Picks" />
            <Tab value="leaderboard" label="Leaderboard" />
          </Tabs>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && <HighVoltageOverview />}
          {activeTab === 'scanner' && <HighVoltageScanner />}
          {activeTab === 'solana' && <HighVoltageSolanaTab />}
          {activeTab === 'new' && <HighVoltageNewTab />}
          {activeTab === 'ai-picks' && <HighVoltageAIPicks />}
          {activeTab === 'leaderboard' && <HighVoltageLeaderboard />}
        </div>
      </div>
    </div>
  )
}


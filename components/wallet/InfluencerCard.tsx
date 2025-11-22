'use client'

// Premium Influencer Card Component
// Displays influencer information when referral code is validated

import type { InfluencerData } from '@/hooks/useReferral'

interface InfluencerCardProps {
  influencer: InfluencerData
}

const tierConfig = {
  PRO: {
    label: 'PRO',
    border: 'border-yellow-400/40',
    bg: 'bg-yellow-400/5',
    text: 'text-yellow-400',
    gradient: 'from-yellow-400/20 to-yellow-600/10',
  },
  PLATINUM: {
    label: 'PLATINUM',
    border: 'border-accent-primary/40',
    bg: 'bg-accent-primary/5',
    text: 'text-accent-primary',
    gradient: 'from-accent-primary/20 to-accent-primary/10',
  },
  GOLD: {
    label: 'GOLD',
    border: 'border-warning/40',
    bg: 'bg-warning/5',
    text: 'text-warning',
    gradient: 'from-warning/20 to-warning/10',
  },
  SILVER: {
    label: 'SILVER',
    border: 'border-gray-400/40',
    bg: 'bg-gray-400/5',
    text: 'text-gray-400',
    gradient: 'from-gray-400/20 to-gray-400/10',
  },
}

export function InfluencerCard({ influencer }: InfluencerCardProps) {
  const config = tierConfig[influencer.tier]

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  return (
    <div
      className={`influencer-card-premium relative overflow-hidden rounded-2xl border ${config.border} bg-gradient-to-br ${config.gradient} p-6 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4`}
    >
      {/* Background Glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-50 blur-2xl`}></div>

      {/* Content */}
      <div className="relative flex items-start gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {influencer.avatarUrl ? (
            <img
              src={influencer.avatarUrl}
              alt={influencer.username}
              className="h-16 w-16 rounded-full border-2 border-border-subtle object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border-subtle bg-bg-surfaceSoft">
              <span className="text-2xl font-bold text-text-secondary">
                {influencer.username.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-lg font-bold text-text-primary">@{influencer.username}</span>
            <span
              className={`rounded-full border ${config.border} ${config.bg} px-2.5 py-0.5 text-xs font-semibold ${config.text}`}
            >
              {config.label}
            </span>
          </div>

          <div className="mb-3 text-sm text-text-muted">
            {formatFollowers(influencer.followers)} Followers
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-3">
            <p className="text-sm leading-relaxed text-text-secondary">
              <span className="font-semibold text-text-primary">Bu davetle</span> daha yüksek komisyon payı kazanırsın.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Accent Line */}
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${config.gradient}`}></div>
    </div>
  )
}


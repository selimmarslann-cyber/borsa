// Wallet & Earnings Types
// NON-CUSTODIAL: All portfolio data is read-only from on-chain

export type ProgramLevel = 'Standard' | 'Silver' | 'Gold' | 'Platinum' | 'Pro'

export type WalletTab = 'spot' | 'earn' | 'referrals' | 'quests'

export interface WalletSummary {
  totalPortfolioUsd: number
  totalEarningsUsd: number
  programLevel: ProgramLevel
  referralStats: {
    level1Count: number
    level2Count: number
    totalReferralEarningsUsd: number
  }
  cashbackStats: {
    totalCashbackUsd: number
  }
  questStats: {
    completedCount: number
    pendingCount: number
    questEarningsUsd: number
  }
}

export interface TokenBalance {
  symbol: string
  amount: number
  usdValue: number
  chain: string
  logoUrl?: string
}

export interface EarningsHistory {
  date: string
  source: 'Referral (L1)' | 'Referral (L2)' | 'İşlem İadesi' | 'Görev Ödülü' | 'Cashback'
  description: string
  amountUsd: number
}

export type QuestStatus = 'COMPLETED' | 'IN_PROGRESS' | 'LOCKED'

export interface Quest {
  id: string
  title: string
  description: string
  status: QuestStatus
  rewardLabel: string
  progress?: {
    current: number
    target: number
  }
}

export interface QuestsData {
  summary: {
    completedCount: number
    pendingCount: number
    questEarningsUsd: number
  }
  quests: Quest[]
}

export interface ReferralListItem {
  addressMasked: string
  level: 1 | 2
  joinedAt: string
  totalVolumeUsd: number
  yourEarningsUsd: number
}

// Extend ReferralSummary for wallet page
export interface ReferralSummary {
  code: string
  level1Count: number
  level2Count: number
  totalEarned: number
  programLevel?: ProgramLevel
  balances?: Array<{
    tokenSymbol: string
    totalEarned: number
    totalWithdrawn: number
    currentBalance: number
  }>
}


// Referral System Types
// NON-CUSTODIAL: Only wallet addresses and referral relationships are stored

export type ReferralCodeType = 'USER' | 'INFLUENCER'
export type ReferralTier = 'STANDARD' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'PRO'
export type InfluencerStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
export type PayoutStatus = 'PENDING' | 'PAID'

// User Model
export interface User {
  id: string // UUID
  walletAddress: string // Lowercase, unique
  displayName?: string
  createdAt: Date
  updatedAt: Date
}

// Referral Code Model
export interface ReferralCode {
  id: string // UUID
  code: string // Unique, e.g., "selimarslan", "x8FH2K"
  ownerUserId: string // FK → users.id
  type: ReferralCodeType
  tier: ReferralTier
  createdAt: Date
  updatedAt: Date
}

// Referral Relation Model
export interface ReferralRelation {
  id: string // UUID
  inviterUserId: string // FK → users.id (who referred)
  inviteeUserId: string // FK → users.id (who was referred)
  level: 1 | 2 // L1 or L2 referral
  sourceCodeId: string // FK → referral_codes.id
  createdAt: Date
}

// Fee Event Model (for tracking platform fees)
export interface FeeEvent {
  id: string // UUID
  txHash: string
  userWallet: string // Lowercase
  chainId: number
  feeTokenSymbol: string // Usually USDT/USDC
  feeAmount: number // Decimal
  createdAt: Date
}

// Referral Balance Model (aggregate earnings)
export interface ReferralBalance {
  id: string // UUID
  userId: string // FK → users.id
  tokenSymbol: string
  totalEarned: number // Decimal
  totalWithdrawn: number // Decimal
  createdAt: Date
  updatedAt: Date
}

// Referral Payouts Model (log for future payout system)
export interface ReferralPayout {
  id: string // UUID
  userId: string // FK → users.id
  amountTokenSymbol: string
  amount: number // Decimal
  status: PayoutStatus
  createdAt: Date
  paidAt?: Date
}

// Influencer Application Model
export interface InfluencerApplication {
  id: string // UUID
  userId: string // FK → users.id
  socials: {
    twitter?: string
    youtube?: string
    tiktok?: string
    telegram?: string
    instagram?: string
  }
  followersApprox: number
  note?: string
  status: InfluencerStatus
  decidedByAdminId?: string
  createdAt: Date
  updatedAt: Date
}

// Referral Reward Config (constants)
export interface ReferralRewardConfig {
  LEVEL1_SHARE_PCT: number // 0.05 = 5%
  LEVEL2_SHARE_PCT: number // 0.01 = 1%
  TIER_MULTIPLIERS: Record<ReferralTier, number>
}

export const REFERRAL_CONFIG: ReferralRewardConfig = {
  LEVEL1_SHARE_PCT: 0.05, // 5%
  LEVEL2_SHARE_PCT: 0.01, // 1%
  TIER_MULTIPLIERS: {
    STANDARD: 1.0,
    SILVER: 1.1,
    GOLD: 1.25,
    PLATINUM: 1.4,
    PRO: 1.5,
  },
}

// API Response Types
export interface ReferralSummary {
  code: string
  level1Count: number
  level2Count: number
  totalEarned: number
  balances: Array<{
    tokenSymbol: string
    totalEarned: number
    totalWithdrawn: number
    currentBalance: number
  }>
}

export interface ReferralRelationDetail {
  id: string
  inviteeWallet: string // Masked
  level: 1 | 2
  joinDate: Date
  estimatedVolume?: number // Placeholder for future
}


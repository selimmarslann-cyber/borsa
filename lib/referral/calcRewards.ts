// Referral Reward Calculation
// Computes referral rewards from fee events

import { db } from '@/lib/db'
import { REFERRAL_CONFIG } from '@/types/referral'
import type { ReferralTier } from '@/types/referral'

/**
 * Compute rewards for a specific fee event
 * Distributes fees to L1 and L2 referrers based on tier multipliers
 */
export async function computeRewardsForFeeEvent(feeEventId: string): Promise<void> {
  const feeEvent = db.getFeeEvent(feeEventId)
  if (!feeEvent) {
    throw new Error(`Fee event not found: ${feeEventId}`)
  }

  // Get user who made the trade
  const tradeUser = db.getUserByWallet(feeEvent.userWallet)
  if (!tradeUser) {
    // User not found, skip reward calculation
    return
  }

  // Get L1 referrer (direct referrer)
  const l1Relations = db.getReferralRelationsByInvitee(tradeUser.id, 1)
  if (l1Relations.length === 0) {
    // No referrer, no rewards to distribute
    return
  }

  const l1Relation = l1Relations[0] // Should be only one
  const l1Referrer = db.getUserById(l1Relation.inviterUserId)
  if (!l1Referrer) {
    return
  }

  // Get L1 referrer's referral code for tier check
  const l1Code = db.getReferralCode(
    Array.from(db.getReferralCodesByUser(l1Referrer.id, 'INFLUENCER'))[0]?.code ||
      Array.from(db.getReferralCodesByUser(l1Referrer.id))[0]?.code ||
      ''
  )

  // Calculate L1 reward
  const l1BaseShare = feeEvent.feeAmount * REFERRAL_CONFIG.LEVEL1_SHARE_PCT
  const l1Multiplier = l1Code?.type === 'INFLUENCER' 
    ? REFERRAL_CONFIG.TIER_MULTIPLIERS[l1Code.tier] 
    : 1.0
  const l1FinalShare = l1BaseShare * l1Multiplier

  // Update L1 referrer balance
  updateReferralBalance(l1Referrer.id, feeEvent.feeTokenSymbol, l1FinalShare)

  // Get L2 referrer (referrer of L1 referrer)
  const l2Relations = db.getReferralRelationsByInvitee(l1Referrer.id, 1)
  if (l2Relations.length > 0) {
    const l2Relation = l2Relations[0]
    const l2Referrer = db.getUserById(l2Relation.inviterUserId)
    if (l2Referrer) {
      // Get L2 referrer's referral code for tier check
      const l2Code = db.getReferralCode(
        Array.from(db.getReferralCodesByUser(l2Referrer.id, 'INFLUENCER'))[0]?.code ||
          Array.from(db.getReferralCodesByUser(l2Referrer.id))[0]?.code ||
          ''
      )

      // Calculate L2 reward
      const l2BaseShare = feeEvent.feeAmount * REFERRAL_CONFIG.LEVEL2_SHARE_PCT
      const l2Multiplier = l2Code?.type === 'INFLUENCER'
        ? REFERRAL_CONFIG.TIER_MULTIPLIERS[l2Code.tier]
        : 1.0
      const l2FinalShare = l2BaseShare * l2Multiplier

      // Update L2 referrer balance
      updateReferralBalance(l2Referrer.id, feeEvent.feeTokenSymbol, l2FinalShare)
    }
  }
}

/**
 * Compute total referral rewards for a user
 * Returns summary of earnings
 */
export async function computeReferralRewardsForUser(userId: string): Promise<{
  totalEarned: number
  balances: Array<{
    tokenSymbol: string
    totalEarned: number
    totalWithdrawn: number
    currentBalance: number
  }>
}> {
  const balances = db.getReferralBalancesByUser(userId)
  
  let totalEarned = 0
  const balanceBreakdown = balances.map((b) => {
    const currentBalance = b.totalEarned - b.totalWithdrawn
    totalEarned += currentBalance // Sum all balances (would need price oracle for multi-token)
    
    return {
      tokenSymbol: b.tokenSymbol,
      totalEarned: b.totalEarned,
      totalWithdrawn: b.totalWithdrawn,
      currentBalance,
    }
  })

  return {
    totalEarned, // This is a simple sum, in production would use token prices
    balances: balanceBreakdown,
  }
}

/**
 * Update referral balance for a user and token
 * Creates new balance if doesn't exist, otherwise updates
 */
function updateReferralBalance(
  userId: string,
  tokenSymbol: string,
  amount: number
): void {
  const existing = db.getReferralBalance(userId, tokenSymbol)
  
  if (existing) {
    db.upsertReferralBalance({
      ...existing,
      totalEarned: existing.totalEarned + amount,
      updatedAt: new Date(),
    })
  } else {
    db.upsertReferralBalance({
      id: uuidv4(),
      userId,
      tokenSymbol,
      totalEarned: amount,
      totalWithdrawn: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }
}


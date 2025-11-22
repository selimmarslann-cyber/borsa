// Referral Service
// Main service for referral operations

import { db } from '@/lib/db'
import { getOrCreateUser, createReferralRelation } from './userService'
import { computeReferralRewardsForUser } from './calcRewards'
import type { ReferralSummary } from '@/types/referral'

/**
 * Get referral summary for a user
 */
export async function getReferralSummary(userId: string): Promise<ReferralSummary | null> {
  const user = db.getUserById(userId)
  if (!user) {
    return null
  }
  
  // Get user's referral code
  const codes = db.getReferralCodesByUser(userId)
  const primaryCode = codes.find((c) => c.type === 'USER') || codes[0]
  if (!primaryCode) {
    return null
  }
  
  // Count referrals
  const l1Relations = db.getReferralRelationsByInviter(userId, 1)
  const l2Relations = db.getReferralRelationsByInviter(userId, 2)
  
  // Get earnings
  const rewards = await computeReferralRewardsForUser(userId)
  
  return {
    code: primaryCode.code,
    level1Count: l1Relations.length,
    level2Count: l2Relations.length,
    totalEarned: rewards.totalEarned,
    balances: rewards.balances,
  }
}

/**
 * Register user with referral code
 * Called when a user connects wallet with a referral link
 */
export async function registerUserWithReferral(
  walletAddress: string,
  referralCode?: string,
  displayName?: string
): Promise<{ user: any; referralRegistered: boolean }> {
  // Create or get user
  const user = getOrCreateUser(walletAddress, displayName)
  
  // If referral code provided and user is new
  let referralRegistered = false
  if (referralCode && user.createdAt.getTime() === Date.now() - 1000) {
    // User was just created (within 1 second)
    try {
      createReferralRelation(user.id, referralCode)
      referralRegistered = true
    } catch (error) {
      // Referral relation failed (e.g., invalid code or self-referral)
      console.error('Failed to create referral relation:', error)
    }
  }
  
  return { user, referralRegistered }
}

/**
 * Get referral relations for a user
 */
export function getUserReferralRelations(userId: string) {
  const l1Relations = db.getReferralRelationsByInviter(userId, 1)
  const l2Relations = db.getReferralRelationsByInviter(userId, 2)
  
  const l1Details = l1Relations.map((r) => {
    const invitee = db.getUserById(r.inviteeUserId)
    return {
      id: r.id,
      inviteeWallet: invitee?.walletAddress 
        ? `${invitee.walletAddress.substring(0, 6)}...${invitee.walletAddress.substring(38)}`
        : 'Unknown',
      level: 1,
      joinDate: r.createdAt,
    }
  })
  
  const l2Details = l2Relations.map((r) => {
    const invitee = db.getUserById(r.inviteeUserId)
    return {
      id: r.id,
      inviteeWallet: invitee?.walletAddress
        ? `${invitee.walletAddress.substring(0, 6)}...${invitee.walletAddress.substring(38)}`
        : 'Unknown',
      level: 2,
      joinDate: r.createdAt,
    }
  })
  
  return {
    level1: l1Details,
    level2: l2Details,
    total: l1Details.length + l2Details.length,
  }
}


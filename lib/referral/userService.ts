// User Service
// Handles user creation and referral code generation

import { db } from '@/lib/db'
import { generateReferralCode } from './generateCode'
import type { User, ReferralCode } from '@/types/referral'
import { v4 as uuidv4 } from 'uuid'

/**
 * Get or create user by wallet address
 * Creates referral code if user doesn't exist
 */
export function getOrCreateUser(walletAddress: string, displayName?: string): User {
  const normalizedAddress = walletAddress.toLowerCase()
  
  // Check if user exists
  let user = db.getUserByWallet(normalizedAddress)
  
  if (!user) {
    // Create new user
    user = {
      id: uuidv4(),
      walletAddress: normalizedAddress,
      displayName,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    db.createUser(user)
    
    // Create default USER referral code
    createUserReferralCode(user.id, displayName)
  }
  
  return user
}

/**
 * Create USER-type referral code for a user
 */
export function createUserReferralCode(userId: string, displayName?: string): ReferralCode {
  let code: string
  let attempts = 0
  const maxAttempts = 10
  
  // Generate unique code
  do {
    code = generateReferralCode(displayName)
    attempts++
    
    if (attempts > maxAttempts) {
      // Fallback: use UUID-based code
      code = `user${uuidv4().substring(0, 8)}`
    }
  } while (db.getReferralCode(code) && attempts < maxAttempts)
  
  const referralCode: ReferralCode = {
    id: uuidv4(),
    code: code.toLowerCase(),
    ownerUserId: userId,
    type: 'USER',
    tier: 'STANDARD',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  
  db.createReferralCode(referralCode)
  return referralCode
}

/**
 * Create referral relation when a user signs up with a referral code
 */
export function createReferralRelation(
  inviteeUserId: string,
  referralCode: string
): { l1Relation: ReferralRelation | null; l2Relation: ReferralRelation | null } {
  const code = db.getReferralCode(referralCode.toLowerCase())
  if (!code) {
    throw new Error(`Referral code not found: ${referralCode}`)
  }
  
  const inviterUserId = code.ownerUserId
  
  // Prevent self-referral (Data integrity check)
  if (inviterUserId === inviteeUserId) {
    throw new Error('Cannot refer yourself')
  }
  
  // Check if relation already exists for this invitee at level 1 (Data integrity check)
  const existingL1 = db.getReferralRelationsByInvitee(inviteeUserId, 1)
  if (existingL1.length > 0) {
    // Relation already exists, return existing
    const existing = existingL1[0]
    const l2 = db.getReferralRelationsByInvitee(inviteeUserId, 2)
    return {
      l1Relation: existing,
      l2Relation: l2.length > 0 ? l2[0] : null,
    }
  }
  
  // Additional integrity check: ensure same invitee + level combination doesn't exist
  const allInviteeRelations = db.getReferralRelationsByInvitee(inviteeUserId)
  const duplicateL1 = allInviteeRelations.find(r => r.level === 1 && r.inviterUserId === inviterUserId)
  if (duplicateL1) {
    throw new Error('Referral relation already exists')
  }
  
  // Create L1 relation
  const l1Relation: ReferralRelation = {
    id: uuidv4(),
    inviterUserId,
    inviteeUserId,
    level: 1,
    sourceCodeId: code.id,
    createdAt: new Date(),
  }
  
  db.createReferralRelation(l1Relation)
  
  // Check if inviter has a referrer (L2 relation)
  let l2Relation: ReferralRelation | null = null
  const inviterL1Relations = db.getReferralRelationsByInvitee(inviterUserId, 1)
  if (inviterL1Relations.length > 0) {
    const inviterReferrer = inviterL1Relations[0]
    
    // Create L2 relation
    l2Relation = {
      id: uuidv4(),
      inviterUserId: inviterReferrer.inviterUserId,
      inviteeUserId, // Same invitee, but through L2
      level: 2,
      sourceCodeId: code.id,
      createdAt: new Date(),
    }
    
    db.createReferralRelation(l2Relation)
  }
  
  return { l1Relation, l2Relation }
}


// Seed Referral Demo Data
// Creates sample users, referral relations, fee events, and computes rewards

import { db } from '@/lib/db'
import { getOrCreateUser, createReferralRelation, createUserReferralCode } from '@/lib/referral/userService'
import { computeRewardsForFeeEvent } from '@/lib/referral/calcRewards'
import type { FeeEvent, ReferralCode } from '@/types/referral'
import { v4 as uuidv4 } from 'uuid'

async function seedReferralDemo() {
  console.log('🌱 Seeding referral demo data...')

  // Create users
  const user1 = getOrCreateUser('0x1111111111111111111111111111111111111111', 'Alice')
  const user2 = getOrCreateUser('0x2222222222222222222222222222222222222222', 'Bob')
  const user3 = getOrCreateUser('0x3333333333333333333333333333333333333333', 'Charlie')
  const user4 = getOrCreateUser('0x4444444444444444444444444444444444444444', 'Diana')
  const user5 = getOrCreateUser('0x5555555555555555555555555555555555555555', 'Eve')

  console.log('✅ Created 5 users')

  // Create referral codes for all users
  const code1 = db.getReferralCodesByUser(user1.id, 'USER')[0]
  const code2 = db.getReferralCodesByUser(user2.id, 'USER')[0]
  const code3 = db.getReferralCodesByUser(user3.id, 'USER')[0]
  const code4 = db.getReferralCodesByUser(user4.id, 'USER')[0]
  const code5 = db.getReferralCodesByUser(user5.id, 'USER')[0]

  console.log('✅ Created referral codes')

  // Create referral relations
  // user1 refers user2 (L1)
  try {
    createReferralRelation(user2.id, code1!.code)
    console.log('✅ User1 → User2 (L1)')
  } catch (e) {
    console.log('⚠️ User1 → User2 relation already exists')
  }

  // user2 refers user3 (L1), user1 gets user3 (L2)
  try {
    createReferralRelation(user3.id, code2!.code)
    console.log('✅ User2 → User3 (L1), User1 → User3 (L2)')
  } catch (e) {
    console.log('⚠️ User2 → User3 relation already exists')
  }

  // user3 refers user4 (L1), user2 gets user4 (L2), user1 gets nothing (no L3)
  try {
    createReferralRelation(user4.id, code3!.code)
    console.log('✅ User3 → User4 (L1), User2 → User4 (L2)')
  } catch (e) {
    console.log('⚠️ User3 → User4 relation already exists')
  }

  // Create influencer code for user1
  const influencerCode: ReferralCode = {
    id: uuidv4(),
    code: `influencer-${code1!.code}`,
    ownerUserId: user1.id,
    type: 'INFLUENCER',
    tier: 'PRO',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  db.createReferralCode(influencerCode)
  console.log('✅ Created influencer code for User1 (PRO tier)')

  // Create fee events
  const feeEvents: FeeEvent[] = [
    {
      id: uuidv4(),
      txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
      userWallet: user2.walletAddress,
      chainId: 1,
      feeTokenSymbol: 'USDT',
      feeAmount: 100, // $100 fee
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
    },
    {
      id: uuidv4(),
      txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
      userWallet: user3.walletAddress,
      chainId: 1,
      feeTokenSymbol: 'USDT',
      feeAmount: 50, // $50 fee
      createdAt: new Date(Date.now() - 43200000), // 12 hours ago
    },
    {
      id: uuidv4(),
      txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
      userWallet: user4.walletAddress,
      chainId: 1,
      feeTokenSymbol: 'USDT',
      feeAmount: 75, // $75 fee
      createdAt: new Date(Date.now() - 3600000), // 1 hour ago
    },
    {
      id: uuidv4(),
      txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
      userWallet: user2.walletAddress,
      chainId: 1,
      feeTokenSymbol: 'USDC',
      feeAmount: 25, // $25 fee
      createdAt: new Date(Date.now() - 7200000), // 2 hours ago
    },
  ]

  // Create fee events
  feeEvents.forEach((event) => {
    db.createFeeEvent(event)
  })
  console.log('✅ Created', feeEvents.length, 'fee events')

  // Compute rewards for all fee events
  for (const event of feeEvents) {
    try {
      await computeRewardsForFeeEvent(event.id)
    } catch (error) {
      console.error('Error computing rewards for event:', event.id, error)
    }
  }
  console.log('✅ Computed referral rewards')

  // Summary
  console.log('\n📊 Summary:')
  console.log('- Users:', 5)
  console.log('- Referral Relations:', db.getReferralRelationsByInviter(user1.id).length, 'for User1')
  console.log('- Fee Events:', feeEvents.length)
  
  const user1Balances = db.getReferralBalancesByUser(user1.id)
  console.log('- User1 Earnings:', user1Balances.map(b => `${b.tokenSymbol}: ${b.totalEarned.toFixed(2)}`).join(', '))

  console.log('\n✅ Referral demo data seeded successfully!')
}

// Run seed
seedReferralDemo()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Error seeding referral demo data:', error)
    process.exit(1)
  })


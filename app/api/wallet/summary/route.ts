// Wallet Summary API
// Returns wallet summary including portfolio, earnings, and program level

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getReferralSummary } from '@/lib/referral/referralService'
import type { WalletSummary } from '@/types/wallet'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const walletAddress = searchParams.get('wallet')

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet parameter is required' },
        { status: 400 }
      )
    }

    // Get user by wallet
    const user = db.getUserByWallet(walletAddress.toLowerCase())
    
    // Get referral summary if user exists
    let referralSummary = null
    if (user) {
      try {
        referralSummary = await getReferralSummary(user.id)
      } catch (error) {
        console.error('Error fetching referral summary:', error)
      }
    }

    // Mock portfolio data (in production, fetch from on-chain)
    const totalPortfolioUsd = 12430.12

    // Calculate total earnings from referral + cashback + quests
    const totalReferralEarningsUsd = referralSummary?.totalEarned || 162.10
    const totalCashbackUsd = 42.25 // Mock cashback
    const totalQuestEarningsUsd = 14.00 // Mock quest earnings
    const totalEarningsUsd = totalReferralEarningsUsd + totalCashbackUsd + totalQuestEarningsUsd

    // Determine program level based on referral count
    let programLevel: WalletSummary['programLevel'] = 'Standard'
    if (referralSummary) {
      const totalReferrals = referralSummary.level1Count + referralSummary.level2Count
      if (totalReferrals >= 100) {
        programLevel = 'Pro'
      } else if (totalReferrals >= 50) {
        programLevel = 'Platinum'
      } else if (totalReferrals >= 25) {
        programLevel = 'Gold'
      } else if (totalReferrals >= 10) {
        programLevel = 'Silver'
      }
    }

    // Check if user has influencer tier (override)
    if (user) {
      const influencerCodes = db.getReferralCodesByUser(user.id, 'INFLUENCER')
      if (influencerCodes.length > 0) {
        const tier = influencerCodes[0].tier
        if (tier === 'PRO') programLevel = 'Pro'
        else if (tier === 'PLATINUM') programLevel = 'Platinum'
        else if (tier === 'GOLD') programLevel = 'Gold'
        else if (tier === 'SILVER') programLevel = 'Silver'
      }
    }

    const summary: WalletSummary = {
      totalPortfolioUsd,
      totalEarningsUsd,
      programLevel,
      referralStats: {
        level1Count: referralSummary?.level1Count || 34,
        level2Count: referralSummary?.level2Count || 8,
        totalReferralEarningsUsd,
      },
      cashbackStats: {
        totalCashbackUsd,
      },
      questStats: {
        completedCount: 3, // Mock
        pendingCount: 2, // Mock
        questEarningsUsd: totalQuestEarningsUsd,
      },
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Error fetching wallet summary:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch wallet summary' },
      { status: 500 }
    )
  }
}


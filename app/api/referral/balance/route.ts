// Referral Balance API
// Returns referral earnings balance for authenticated user

import { NextRequest, NextResponse } from 'next/server'
import { computeReferralRewardsForUser } from '@/lib/referral/calcRewards'
import { db } from '@/lib/db'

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
    if (!user) {
      return NextResponse.json(
        { error: 'User not found. Connect wallet first.' },
        { status: 404 }
      )
    }

    // Get rewards summary
    const rewards = await computeReferralRewardsForUser(user.id)

    return NextResponse.json({
      userId: user.id,
      walletAddress: user.walletAddress,
      ...rewards,
    })
  } catch (error) {
    console.error('Error fetching referral balance:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch referral balance' },
      { status: 500 }
    )
  }
}


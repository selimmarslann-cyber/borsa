// Referral Summary API
// Returns referral summary for authenticated user

import { NextRequest, NextResponse } from 'next/server'
import { getReferralSummary } from '@/lib/referral/referralService'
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

    // Get referral summary
    const summary = await getReferralSummary(user.id)
    if (!summary) {
      return NextResponse.json(
        { error: 'Referral code not found for user' },
        { status: 404 }
      )
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Error fetching referral summary:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch referral summary' },
      { status: 500 }
    )
  }
}


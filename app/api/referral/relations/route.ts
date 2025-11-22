// Referral Relations API
// Returns list of referrals (L1 and L2) for authenticated user

import { NextRequest, NextResponse } from 'next/server'
import { getUserReferralRelations } from '@/lib/referral/referralService'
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

    // Get referral relations
    const relations = getUserReferralRelations(user.id)

    return NextResponse.json({ relations })
  } catch (error) {
    console.error('Error fetching referral relations:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch referral relations' },
      { status: 500 }
    )
  }
}


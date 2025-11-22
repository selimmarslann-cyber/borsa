// Referral List API
// Returns detailed list of referrals with volume and earnings

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserReferralRelations } from '@/lib/referral/referralService'
import type { ReferralListItem } from '@/types/wallet'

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

    // Mock detailed referral list with volume and earnings
    // In production, calculate from fee_events
    const referralList: ReferralListItem[] = [
      ...relations.level1.map((r, index) => ({
        addressMasked: r.inviteeWallet,
        level: 1 as const,
        joinedAt: r.joinDate.toISOString().split('T')[0],
        totalVolumeUsd: Math.random() * 10000 + 5000, // Mock volume
        yourEarningsUsd: Math.random() * 20 + 10, // Mock earnings
      })),
      ...relations.level2.map((r, index) => ({
        addressMasked: r.inviteeWallet,
        level: 2 as const,
        joinedAt: r.joinDate.toISOString().split('T')[0],
        totalVolumeUsd: Math.random() * 5000 + 2000, // Mock volume
        yourEarningsUsd: Math.random() * 5 + 2, // Mock earnings
      })),
    ]

    // Sort by join date (newest first)
    referralList.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())

    return NextResponse.json({ referrals: referralList })
  } catch (error) {
    console.error('Error fetching referral list:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch referral list' },
      { status: 500 }
    )
  }
}


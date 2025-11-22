// Referral Validation API
// Validates referral code and returns influencer data if applicable

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')

    if (!code || code.trim().length === 0) {
      return NextResponse.json(
        { error: 'Referral code is required' },
        { status: 400 }
      )
    }

    // Find referral code
    const referralCodes = db.getReferralCodesByCode(code.trim().toUpperCase())
    if (referralCodes.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid referral code',
        },
        { status: 404 }
      )
    }

    const referralCode = referralCodes[0]

    // Check if it's an influencer code
    if (referralCode.type === 'INFLUENCER') {
      // Get influencer application for extra data
      const influencerApps = db.getInfluencerApplicationsByUserId(referralCode.ownerUserId)
      const influencerApp = influencerApps.find((app) => app.status === 'APPROVED')
      
      // Get user for username
      const user = db.getUserById(referralCode.ownerUserId)
      
      // Get username from socials or displayName
      const username = influencerApp?.socials?.twitter 
        ? influencerApp.socials.twitter.replace('@', '').replace('https://twitter.com/', '').replace('https://x.com/', '')
        : user?.displayName || referralCode.code
      
      return NextResponse.json({
        success: true,
        influencer: {
          username: username,
          tier: (referralCode.tier || 'SILVER') as 'PRO' | 'PLATINUM' | 'GOLD' | 'SILVER',
          followers: influencerApp?.followersApprox || 0,
          avatarUrl: undefined, // Not stored in InfluencerApplication
          code: referralCode.code,
        },
      })
    }

    // Valid user code but not influencer
    return NextResponse.json({
      success: true,
      influencer: null,
      message: 'Valid referral code',
    })
  } catch (error) {
    console.error('Error validating referral code:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to validate referral code',
      },
      { status: 500 }
    )
  }
}


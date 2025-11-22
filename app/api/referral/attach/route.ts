// Referral Attach API
// Attaches referral code to an existing user (after wallet connection)

import { NextRequest, NextResponse } from 'next/server'
import { registerUserWithReferral } from '@/lib/referral/referralService'
import { checkRateLimit, getClientIP } from '@/lib/referral/rateLimiter'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(request)
    const rateLimit = checkRateLimit('/api/referral/attach', clientIP)
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          resetAt: rateLimit.resetAt,
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': rateLimit.resetAt.toString(),
          },
        }
      )
    }

    const body = await request.json()
    const { walletAddress, referralCode } = body

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'walletAddress is required' },
        { status: 400 }
      )
    }

    if (!referralCode) {
      return NextResponse.json(
        { error: 'referralCode is required' },
        { status: 400 }
      )
    }

    // Additional rate limit per wallet address
    const walletRateLimit = checkRateLimit('/api/referral/attach', walletAddress.toLowerCase())
    if (!walletRateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Too many attach attempts from this wallet. Please try again later.',
          resetAt: walletRateLimit.resetAt,
        },
        { status: 429 }
      )
    }

    // Attach referral to user (this will create relation if user exists)
    const result = await registerUserWithReferral(
      walletAddress,
      referralCode,
      undefined // displayName
    )

    return NextResponse.json(
      {
        success: true,
        referralAttached: result.referralRegistered,
        user: {
          id: result.user.id,
          walletAddress: result.user.walletAddress,
        },
      },
      {
        headers: {
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
          'X-RateLimit-Reset': rateLimit.resetAt.toString(),
        },
      }
    )
  } catch (error) {
    console.error('Error attaching referral:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to attach referral' },
      { status: 500 }
    )
  }
}


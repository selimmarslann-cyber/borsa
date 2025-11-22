// Referral Registration API
// Registers user with referral code (called when wallet connects with ?ref=CODE)

import { NextRequest, NextResponse } from 'next/server'
import { registerUserWithReferral } from '@/lib/referral/referralService'
import { checkRateLimit, getClientIP } from '@/lib/referral/rateLimiter'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(request)
    const rateLimit = checkRateLimit('/api/referral/register', clientIP)
    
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
    const { walletAddress, referralCode, displayName } = body

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'walletAddress is required' },
        { status: 400 }
      )
    }

    // Additional rate limit per wallet address
    const walletRateLimit = checkRateLimit('/api/referral/register', walletAddress.toLowerCase())
    if (!walletRateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Too many registration attempts from this wallet. Please try again later.',
          resetAt: walletRateLimit.resetAt,
        },
        { status: 429 }
      )
    }

    // Register user with referral code
    const result = await registerUserWithReferral(
      walletAddress,
      referralCode,
      displayName
    )

    return NextResponse.json(
      {
        success: true,
        user: {
          id: result.user.id,
          walletAddress: result.user.walletAddress,
          displayName: result.user.displayName,
        },
        referralRegistered: result.referralRegistered,
      },
      {
        headers: {
          'X-RateLimit-Remaining': rateLimit.remaining.toString(),
          'X-RateLimit-Reset': rateLimit.resetAt.toString(),
        },
      }
    )
  } catch (error) {
    console.error('Error registering user with referral:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to register user' },
      { status: 500 }
    )
  }
}


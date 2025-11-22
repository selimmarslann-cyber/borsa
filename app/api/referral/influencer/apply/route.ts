// Influencer Application API
// Submits influencer application

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getOrCreateUser } from '@/lib/referral/userService'
import { checkRateLimit, getClientIP } from '@/lib/referral/rateLimiter'
import type { InfluencerApplication } from '@/types/referral'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(request)
    const rateLimit = checkRateLimit('/api/referral/influencer/apply', clientIP)
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          resetAt: rateLimit.resetAt,
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { walletAddress, socials, followersApprox, note } = body

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'walletAddress is required' },
        { status: 400 }
      )
    }

    // Get or create user
    const user = getOrCreateUser(walletAddress)

    // Check if user already has an application
    const existingApp = db.getInfluencerApplicationByUser(user.id)
    if (existingApp && (existingApp.status === 'PENDING' || existingApp.status === 'APPROVED')) {
      return NextResponse.json(
        { error: 'You already have an active influencer application' },
        { status: 400 }
      )
    }

    // Create new application
    const application: InfluencerApplication = {
      id: uuidv4(),
      userId: user.id,
      socials: socials || {},
      followersApprox: followersApprox || 0,
      note: note || '',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    db.createInfluencerApplication(application)

    return NextResponse.json({
      success: true,
      application: {
        id: application.id,
        status: application.status,
        createdAt: application.createdAt,
      },
    })
  } catch (error) {
    console.error('Error submitting influencer application:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit application' },
      { status: 500 }
    )
  }
}


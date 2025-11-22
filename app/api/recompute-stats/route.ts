// API endpoint to trigger 24h stats recomputation (for testing/cron)

import { NextResponse } from 'next/server'
import { recompute24hStats } from '@/scripts/recompute-24h-stats'

export async function POST() {
  // In production, add authentication/authorization check here
  // Or better: use this endpoint as a webhook for cron services (Vercel Cron, etc.)

  try {
    await recompute24hStats()
    return NextResponse.json({ message: '24h stats recomputed successfully' })
  } catch (error) {
    console.error('Error recomputing stats:', error)
    return NextResponse.json(
      { error: 'Failed to recompute stats' },
      { status: 500 }
    )
  }
}


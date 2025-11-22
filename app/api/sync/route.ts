// Sync API Endpoint
// Manually trigger token and pool sync

import { NextRequest, NextResponse } from 'next/server'
import { syncTopTokensAndPools } from '@/lib/registry/syncTopTokens'

export async function POST(request: NextRequest) {
  try {
    console.log('Manual sync triggered via API')
    const result = await syncTopTokensAndPools()
    
    return NextResponse.json({
      success: true,
      message: 'Sync completed successfully',
      tokenCount: result.tokenCount,
      poolCount: result.poolCount,
    })
  } catch (error) {
    console.error('Sync API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to sync tokens and pools',
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check current registry status
    const { tokenRegistry } = await import('@/lib/registry/TokenRegistry')
    const { poolRegistry } = await import('@/lib/registry/PoolRegistry')
    
    return NextResponse.json({
      tokens: tokenRegistry.getCount(),
      pools: poolRegistry.getCount(),
      isEmpty: tokenRegistry.isEmpty() || poolRegistry.isEmpty(),
    })
  } catch (error) {
    console.error('Sync status API error:', error)
    return NextResponse.json(
      { error: 'Failed to get sync status' },
      { status: 500 }
    )
  }
}

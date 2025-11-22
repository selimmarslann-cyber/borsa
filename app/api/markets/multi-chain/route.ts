// DEPRECATED: Multi-Chain Market Data API
// This endpoint is DEPRECATED and should not be used
// Use /api/markets/top-50 instead (cached, stable, fast)
// 
// This endpoint is kept for backward compatibility but redirects to the new endpoint

import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // Redirect to new cached endpoint
  const searchParams = request.nextUrl.searchParams
  const chain = searchParams.get('chain') || 'all'
  const filter = searchParams.get('filter') || 'top50'
  
  // Map old filter to new tab format
  const tabMap: Record<string, string> = {
    'all': 'top50',
    'gainers': 'gainers',
    'losers': 'losers',
    'trending': 'top50',
  }
  const tab = tabMap[filter] || 'top50'
  
  // Redirect to new endpoint
  return NextResponse.redirect(
    new URL(`/api/markets/top-50?chain=${chain}&tab=${tab}`, request.url)
  )
}

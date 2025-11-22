// DEPRECATED: Market Stats API
// This endpoint is DEPRECATED and should not be used
// Use /api/markets/top-50 instead (cached, stable, fast)
// 
// This endpoint is kept for backward compatibility but redirects to the new endpoint

import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // Redirect to new cached endpoint
  const searchParams = request.nextUrl.searchParams
  const tab = searchParams.get('tab') || 'top50'
  
  // Map old tab to new tab format
  const tabMap: Record<string, string> = {
    'all': 'top50',
    'gainers': 'gainers',
    'losers': 'losers',
    'volume': 'top50',
  }
  const newTab = tabMap[tab] || 'top50'
  
  // Redirect to new endpoint (chain=all for backward compatibility)
  return NextResponse.redirect(
    new URL(`/api/markets/top-50?chain=all&tab=${newTab}`, request.url)
  )
}

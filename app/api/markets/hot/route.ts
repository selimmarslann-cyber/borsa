// DEPRECATED: Hot Markets API
// This endpoint is DEPRECATED and should not be used
// Use /api/markets/top-50 instead (cached, stable, fast)
// 
// This endpoint is kept for backward compatibility but redirects to the new endpoint

import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // Redirect to new cached endpoint
  return NextResponse.redirect(
    new URL('/api/markets/top-50?chain=all&tab=top50', request.url)
  )
}

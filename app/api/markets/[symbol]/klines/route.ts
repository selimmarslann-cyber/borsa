// DEPRECATED: Old Klines API (symbol-based)
// This endpoint is DEPRECATED and should not be used
// Use /api/markets/klines?marketId=... instead (2-tier system: external OHLC + tick-based)
// 
// This endpoint is kept for backward compatibility but redirects to the new endpoint

import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  // Redirect to new marketId-based endpoint
  const { symbol } = params
  const searchParams = request.nextUrl.searchParams
  const interval = searchParams.get('interval') || '1h'
  const limit = searchParams.get('limit') || '200'
  
  // Construct marketId from symbol (fallback format for backward compatibility)
  // In production, you'd want to look up the actual marketId from market registry
  const decodedSymbol = decodeURIComponent(symbol)
  const marketId = `unknown:${decodedSymbol}`
  
  // Redirect to new endpoint
  return NextResponse.redirect(
    new URL(`/api/markets/klines?marketId=${encodeURIComponent(marketId)}&interval=${interval}&limit=${limit}`, request.url)
  )
}

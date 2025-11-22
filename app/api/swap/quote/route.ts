// Advanced Swap Quote API
// Returns optimized route with MEV protection analysis

import { NextRequest, NextResponse } from 'next/server'
import { routeOptimizer } from '@/lib/engine/RouteOptimizer'
import { mevGuard } from '@/lib/engine/MEVGuard'
import type { ChainId } from '@/types/chain'

// GET endpoint for simple quote (used by SwapPage)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromToken = searchParams.get('fromToken') || ''
    const toToken = searchParams.get('toToken') || ''
    const amount = searchParams.get('amount') || '0'
    const chainId = searchParams.get('chainId') || 'ethereum'

    if (!fromToken || !toToken || !amount || parseFloat(amount) <= 0) {
      return NextResponse.json(
        { error: 'Invalid parameters' },
        { status: 400 }
      )
    }

    // Mock quote for now
    const amountNum = parseFloat(amount)
    const mockQuote = {
      estimatedAmountOut: (amountNum * 0.997).toFixed(6), // 0.3% fee (mock)
      priceImpact: 0.5,
      minReceive: (amountNum * 0.995).toFixed(6), // 0.5% slippage
      routeSummary: 'Uniswap V2 (mock)',
    }

    return NextResponse.json({ quote: mockQuote })
  } catch (error) {
    console.error('Error fetching swap quote:', error)
    return NextResponse.json(
      { error: 'Failed to fetch swap quote' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      chain,
      fromToken,
      toToken,
      amount,
      userAddress,
    } = body

    // Validate
    if (!chain || !fromToken || !toToken || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: chain, fromToken, toToken, amount' },
        { status: 400 }
      )
    }

    // Get best route
    const comparison = await routeOptimizer.getBestRoute({
      chain: chain as ChainId,
      fromToken,
      toToken,
      amount,
      userAddress,
    })

    // Analyze MEV risk
    const mevAssessment = await mevGuard.analyzeRoute(comparison.bestRoute)

    // Adjust slippage based on MEV risk
    const safeSlippage = mevGuard.calculateSafeSlippage(
      comparison.bestRoute.recommendedSlippage,
      mevAssessment
    )

    // Update route with safe slippage
    comparison.bestRoute.recommendedSlippage = safeSlippage

    return NextResponse.json({
      route: comparison.bestRoute,
      comparison,
      mevAssessment,
      message: 'Route optimized with MEV protection. User must sign and send transaction via wallet.',
    })
  } catch (error) {
    console.error('Error fetching swap quote:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch swap quote' },
      { status: 500 }
    )
  }
}


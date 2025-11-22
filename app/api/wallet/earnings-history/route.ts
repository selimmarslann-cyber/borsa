// Wallet Earnings History API
// Returns earnings history with date, source, description, amount

import { NextRequest, NextResponse } from 'next/server'
import type { EarningsHistory } from '@/types/wallet'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const walletAddress = searchParams.get('wallet')
    const period = searchParams.get('period') || '30' // 7, 30, all

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet parameter is required' },
        { status: 400 }
      )
    }

    // Mock earnings history
    // In production, fetch from referral_balances, cashback events, quest completions
    const mockHistory: EarningsHistory[] = [
      {
        date: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Referral (L1)',
        description: '0x4f…c1 kullanıcısının işlemi',
        amountUsd: 4.21,
      },
      {
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'İşlem İadesi',
        description: 'ETH/USDT swap fee iadesi',
        amountUsd: 1.13,
      },
      {
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Görev Ödülü',
        description: '"İlk swapını yap" görevini tamamladın',
        amountUsd: 5.0,
      },
      {
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Referral (L2)',
        description: '0xd9…af kullanıcısının işlemi',
        amountUsd: 0.85,
      },
      {
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Cashback',
        description: 'Haftalık cashback bonusu',
        amountUsd: 2.5,
      },
      {
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Referral (L1)',
        description: '0xa2…b3 kullanıcısının işlemi',
        amountUsd: 6.78,
      },
      {
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'İşlem İadesi',
        description: 'ARB/USDT swap fee iadesi',
        amountUsd: 0.92,
      },
      {
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        source: 'Görev Ödülü',
        description: '"3 arkadaşını davet et" görevini tamamladın',
        amountUsd: 10.0,
      },
    ]

    // Filter by period
    let filteredHistory = mockHistory
    if (period === '7') {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
      filteredHistory = mockHistory.filter(
        (h) => new Date(h.date).getTime() >= sevenDaysAgo
      )
    } else if (period === '30') {
      const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
      filteredHistory = mockHistory.filter(
        (h) => new Date(h.date).getTime() >= thirtyDaysAgo
      )
    }
    // 'all' keeps all history

    // Sort by date (newest first)
    filteredHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return NextResponse.json({ history: filteredHistory })
  } catch (error) {
    console.error('Error fetching earnings history:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch earnings history' },
      { status: 500 }
    )
  }
}


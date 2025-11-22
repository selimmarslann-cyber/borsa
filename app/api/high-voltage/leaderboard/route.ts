// High Voltage Leaderboard API
// Returns top traders by ROI, volume, hit rate
// Currently mocked - will connect to real trader stats later

import { NextRequest, NextResponse } from 'next/server'
import type { LeaderboardEntry } from '@/types/highVoltage'

/**
 * GET /api/high-voltage/leaderboard
 * 
 * Returns leaderboard of top traders
 * Currently mocked - will connect to real trader stats later
 * 
 * Returns:
 * - HTTP 200 with { traders: LeaderboardEntry[], stale: boolean }
 */
export async function GET(request: NextRequest) {
  try {
    // Mock leaderboard data
    // In production, this would query trader stats from database
    const mockTraders: LeaderboardEntry[] = [
      {
        rank: 1,
        traderName: 'CryptoWhale',
        walletAddress: '0x1234...5678',
        roi24h: 342.5,
        roi7d: 1250.8,
        volume24h: 2500000,
        trades24h: 127,
        hitRate: 78.5,
      },
      {
        rank: 2,
        traderName: 'DegenTrader',
        walletAddress: '0xabcd...efgh',
        roi24h: 298.3,
        roi7d: 980.2,
        volume24h: 1890000,
        trades24h: 95,
        hitRate: 72.3,
      },
      {
        rank: 3,
        traderName: 'SolanaKing',
        walletAddress: '0x9876...5432',
        roi24h: 267.1,
        roi7d: 856.4,
        volume24h: 1450000,
        trades24h: 68,
        hitRate: 81.2,
      },
      {
        rank: 4,
        traderName: 'PumpMaster',
        walletAddress: '0xfedc...ba98',
        roi24h: 234.7,
        roi7d: 712.9,
        volume24h: 1120000,
        trades24h: 52,
        hitRate: 75.8,
      },
      {
        rank: 5,
        traderName: 'MoonShot',
        walletAddress: '0x2468...ace0',
        roi24h: 198.4,
        roi7d: 645.3,
        volume24h: 980000,
        trades24h: 43,
        hitRate: 69.5,
      },
      {
        rank: 6,
        traderName: 'HighVoltagePro',
        walletAddress: '0x1357...bdf9',
        roi24h: 187.2,
        roi7d: 598.1,
        volume24h: 875000,
        trades24h: 38,
        hitRate: 73.4,
      },
      {
        rank: 7,
        traderName: 'TokenHunter',
        walletAddress: '0x9abc...def0',
        roi24h: 165.8,
        roi7d: 567.3,
        volume24h: 720000,
        trades24h: 31,
        hitRate: 77.1,
      },
      {
        rank: 8,
        traderName: 'ChainHopper',
        walletAddress: '0x5678...9012',
        roi24h: 152.4,
        roi7d: 534.2,
        volume24h: 650000,
        trades24h: 28,
        hitRate: 71.6,
      },
      {
        rank: 9,
        traderName: 'VolatilityMaster',
        walletAddress: '0xcdef...3456',
        roi24h: 138.9,
        roi7d: 498.7,
        volume24h: 580000,
        trades24h: 25,
        hitRate: 74.2,
      },
      {
        rank: 10,
        traderName: 'RiskTaker',
        walletAddress: '0x7890...abcd',
        roi24h: 125.3,
        roi7d: 456.2,
        volume24h: 520000,
        trades24h: 22,
        hitRate: 68.9,
      },
    ]

    return NextResponse.json({
      traders: mockTraders,
      stale: false,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('HighVoltageAPI', 'Error fetching leaderboard', error)
    
    return NextResponse.json({
      traders: [],
      stale: false,
      error: 'Failed to fetch leaderboard.',
      timestamp: Date.now(),
    })
  }
}


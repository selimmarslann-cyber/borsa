// High Voltage Types
// Extended market types for high-risk/high-reward token scanning

import type { MarketRow } from "@/types/markets"

export type PumpStatus = "live" | "cooldown" | "rug_risk" | "normal"

export type HighVoltageToken = MarketRow & {
  roi5m?: number          // % ROI in last 5 minutes
  roi15m?: number        // % ROI in last 15 minutes
  roi1h?: number         // % ROI in last 1 hour
  roi24h?: number        // % ROI in last 24 hours (can reuse change24h)
  volume5m?: number
  volume1h?: number
  newToken?: boolean      // listed in last 24h
  nexRiskScore?: number  // 0-100
  pumpStatus?: PumpStatus
  whaleActivity?: "none" | "light" | "heavy"
}

export type HighVoltageTimeframe = "5m" | "15m" | "1h" | "4h" | "24h"

export type HighVoltageChainFilter = 
  | "ALL"
  | "Ethereum"
  | "BSC"
  | "Solana"
  | "Arbitrum"
  | "Base"
  | "Optimism"
  | "Polygon"
  | "zkSync"

export type HighVoltageRiskFilter = "ALL" | "Low" | "Medium" | "High"

export type HighVoltageTab = 
  | "overview"
  | "scanner"
  | "solana"
  | "new"
  | "ai-picks"
  | "leaderboard"

export interface HighVoltageKPIs {
  topROI24h: {
    token: string
    roi: number
    chain: string
  } | null
  biggestVolumeSpike1h: {
    token: string
    volume: number
    chain: string
  } | null
  newTokens24h: number
  mostRiskyChain: {
    chain: string
    avgRiskScore: number
  } | null
}

export interface LeaderboardEntry {
  rank: number
  traderName: string
  walletAddress: string
  roi24h: number
  roi7d: number
  volume24h: number
  trades24h: number
  hitRate: number
}


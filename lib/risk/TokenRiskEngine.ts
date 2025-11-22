// Token Risk Engine
// Computes risk score for tokens (0-100, higher = riskier)

import type { ChainId } from '@/types/chain'

export type RiskLevel = 'low' | 'medium' | 'high'

export interface RiskScoreResult {
  score: number // 0-100
  level: RiskLevel
  factors: {
    volume: number
    age: number
    liquidity: number
    holderCount?: number
  }
}

/**
 * Token Risk Engine
 * Computes risk score based on various factors
 */
export class TokenRiskEngine {
  /**
   * Compute risk score for a token
   * @param tokenAddress Token contract address
   * @param chainId Chain ID
   * @returns Risk score (0-100, higher = riskier)
   */
  async computeRiskScore(
    tokenAddress: string,
    chainId: ChainId
  ): Promise<RiskScoreResult> {
    // TODO: Fetch real data from:
    // - Volume from DEX APIs
    // - Age from contract creation block
    // - Liquidity from DEX APIs
    // - Holder count from on-chain data

    // Mock calculation for now
    const mockFactors = {
      volume: this.getMockVolume(tokenAddress),
      age: this.getMockAge(tokenAddress),
      liquidity: this.getMockLiquidity(tokenAddress),
    }

    // Calculate score (0-100)
    // Lower volume = higher risk
    // Lower age = higher risk
    // Lower liquidity = higher risk
    let score = 0

    // Volume factor (0-30 points)
    if (mockFactors.volume < 1000) {
      score += 30 // Very low volume = high risk
    } else if (mockFactors.volume < 10000) {
      score += 20
    } else if (mockFactors.volume < 100000) {
      score += 10
    } else {
      score += 0 // Good volume = low risk
    }

    // Age factor (0-30 points)
    if (mockFactors.age < 7) {
      score += 30 // Very new = high risk
    } else if (mockFactors.age < 30) {
      score += 20
    } else if (mockFactors.age < 90) {
      score += 10
    } else {
      score += 0 // Old token = low risk
    }

    // Liquidity factor (0-40 points)
    if (mockFactors.liquidity < 5000) {
      score += 40 // Very low liquidity = high risk
    } else if (mockFactors.liquidity < 50000) {
      score += 25
    } else if (mockFactors.liquidity < 500000) {
      score += 10
    } else {
      score += 0 // Good liquidity = low risk
    }

    // Determine level
    let level: RiskLevel
    if (score >= 70) {
      level = 'high'
    } else if (score >= 30) {
      level = 'medium'
    } else {
      level = 'low'
    }

    return {
      score: Math.min(score, 100),
      level,
      factors: mockFactors,
    }
  }

  /**
   * Get mock volume (TODO: replace with real API call)
   */
  private getMockVolume(tokenAddress: string): number {
    // Mock: hash address to get consistent "random" volume
    const hash = this.simpleHash(tokenAddress)
    return 10000 + (hash % 1000000)
  }

  /**
   * Get mock age in days (TODO: replace with real on-chain data)
   */
  private getMockAge(tokenAddress: string): number {
    // Mock: hash address to get consistent "random" age
    const hash = this.simpleHash(tokenAddress)
    return 30 + (hash % 365)
  }

  /**
   * Get mock liquidity in USD (TODO: replace with real API call)
   */
  private getMockLiquidity(tokenAddress: string): number {
    // Mock: hash address to get consistent "random" liquidity
    const hash = this.simpleHash(tokenAddress)
    return 50000 + (hash % 1000000)
  }

  /**
   * Simple hash function for consistent mock data
   */
  private simpleHash(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32bit integer
    }
    return Math.abs(hash)
  }
}

// Singleton instance
export const tokenRiskEngine = new TokenRiskEngine()


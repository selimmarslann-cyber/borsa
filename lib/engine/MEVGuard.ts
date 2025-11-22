// MEV Protection Module
// Detects sandwich attacks, frontrunning, and other MEV risks

import type { MEVRiskAssessment, OptimizedSwapRoute } from '@/types/swap'

/**
 * MEV Guard
 * Protects users from MEV attacks during swaps
 */
export class MEVGuard {
  /**
   * Analyze swap route for MEV risks
   */
  async analyzeRoute(route: OptimizedSwapRoute, currentGasPrice?: string): Promise<MEVRiskAssessment> {
    const threats: MEVRiskAssessment['threats'] = []
    let riskScore = 0

    // 1. Check price impact (high impact = vulnerable to sandwich)
    if (route.priceImpact > 1.0) {
      threats.push({
        type: 'sandwich',
        severity: route.priceImpact > 3.0 ? 'high' : 'medium',
        description: `High price impact (${route.priceImpact.toFixed(2)}%) makes this trade vulnerable to sandwich attacks`,
        mitigation: 'Use lower slippage tolerance or split into smaller trades',
      })
      riskScore += route.priceImpact > 3.0 ? 40 : 20
    }

    // 2. Check slippage tolerance
    if (route.recommendedSlippage > 2.0) {
      threats.push({
        type: 'slippage',
        severity: route.recommendedSlippage > 5.0 ? 'high' : 'medium',
        description: `High slippage tolerance (${route.recommendedSlippage.toFixed(2)}%) increases MEV risk`,
        mitigation: 'Reduce trade size or wait for better liquidity',
      })
      riskScore += route.recommendedSlippage > 5.0 ? 30 : 15
    }

    // 3. Check gas price (unusually high gas = possible frontrun)
    if (currentGasPrice) {
      const gasPrice = BigInt(currentGasPrice)
      const normalGasPrice = BigInt('20000000000') // 20 gwei baseline
      
      if (gasPrice > normalGasPrice * BigInt(2)) {
        threats.push({
          type: 'gas_manipulation',
          severity: 'medium',
          description: 'Unusually high gas price detected - possible MEV activity',
          mitigation: 'Wait for gas prices to normalize',
        })
        riskScore += 15
      }
    }

    // 4. Check multi-hop complexity (more hops = more attack surface)
    if (route.segments.length > 3) {
      threats.push({
        type: 'sandwich',
        severity: 'low',
        description: `Complex multi-hop route (${route.segments.length} hops) increases attack surface`,
        mitigation: 'Consider simpler route if available',
      })
      riskScore += 10
    }

    // 5. Check route size (large trades = more MEV incentive)
    const amountUsd = parseFloat(route.amountIn) // Simplified, should convert to USD
    if (amountUsd > 10000) {
      threats.push({
        type: 'frontrun',
        severity: 'medium',
        description: 'Large trade size makes frontrunning profitable for MEV bots',
        mitigation: 'Split into smaller trades or use private mempool',
      })
      riskScore += 20
    }

    // Determine risk level
    let riskLevel: MEVRiskAssessment['riskLevel']
    if (riskScore >= 70) {
      riskLevel = 'critical'
    } else if (riskScore >= 50) {
      riskLevel = 'high'
    } else if (riskScore >= 30) {
      riskLevel = 'medium'
    } else {
      riskLevel = 'low'
    }

    // Recommended actions
    const recommendedActions: string[] = []
    if (riskLevel === 'critical' || riskLevel === 'high') {
      recommendedActions.push('Wait for better market conditions')
      recommendedActions.push('Consider splitting into smaller trades')
      recommendedActions.push('Use lower slippage tolerance')
    }
    if (route.priceImpact > 1.0) {
      recommendedActions.push('Monitor price impact closely')
    }

    return {
      riskLevel,
      riskScore: Math.min(riskScore, 100),
      threats,
      recommendedActions,
      safeToExecute: riskLevel === 'low' || riskLevel === 'medium',
    }
  }

  /**
   * Check for sandwich attack patterns
   */
  private detectSandwichPattern(
    priceImpact: number,
    slippage: number,
    gasPrice?: string
  ): boolean {
    // High price impact + high slippage = sandwich risk
    if (priceImpact > 2.0 && slippage > 2.0) {
      return true
    }

    // High gas price spike = possible sandwich in progress
    if (gasPrice) {
      const gas = BigInt(gasPrice)
      const baseline = BigInt('20000000000') // 20 gwei
      if (gas > baseline * BigInt(3)) {
        return true
      }
    }

    return false
  }

  /**
   * Calculate safe slippage based on MEV risk
   */
  calculateSafeSlippage(baseSlippage: number, riskAssessment: MEVRiskAssessment): number {
    if (riskAssessment.riskLevel === 'critical' || riskAssessment.riskLevel === 'high') {
      // Reduce slippage for high-risk trades
      return Math.max(baseSlippage * 0.5, 0.1) // At least 0.1%
    }

    if (riskAssessment.riskLevel === 'medium') {
      // Slightly reduce slippage
      return baseSlippage * 0.8
    }

    // Low risk - use recommended slippage
    return baseSlippage
  }

  /**
   * Recommend safe execution time
   */
  recommendExecutionTime(riskAssessment: MEVRiskAssessment): 'now' | 'wait' | 'delay' {
    if (riskAssessment.riskLevel === 'critical') {
      return 'delay'
    }
    if (riskAssessment.riskLevel === 'high') {
      return 'wait'
    }
    return 'now'
  }
}

// Singleton instance
export const mevGuard = new MEVGuard()


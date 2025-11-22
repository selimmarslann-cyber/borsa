// Advanced Swap Route Types
// Multi-DEX aggregation with MEV protection

import type { ChainId } from './chain'

/**
 * DEX Protocol Type
 */
export type DEXProtocol = 'uniswap-v2' | 'uniswap-v3' | 'pancakeswap' | 'sushiswap' | 'syncswap' | 'zeroswap' | '1inch'

/**
 * Swap Route Segment
 */
export interface RouteSegment {
  dex: DEXProtocol
  dexName: string
  fromToken: string
  toToken: string
  amountIn: string
  amountOut: string
  priceImpact: number // Price impact in percentage
  fee: number // Fee in percentage
  poolAddress?: string
}

/**
 * Optimized Swap Route
 */
export interface OptimizedSwapRoute {
  routeId: string
  fromChain: ChainId
  toChain: ChainId
  fromToken: {
    address: string
    symbol: string
    decimals: number
  }
  toToken: {
    address: string
    symbol: string
    decimals: number
  }
  amountIn: string
  estimatedAmountOut: string
  priceImpact: number // Total price impact
  segments: RouteSegment[] // Multi-hop route segments
  totalGasEstimate: string // Total gas estimate
  totalGasCostUsd?: number // Gas cost in USD
  recommendedSlippage: number // Recommended slippage tolerance
  txData: {
    to: string // Router contract address
    data: string // Encoded function call
    value: string // Native token value
    gasLimit?: string
  }
  estimatedTime: number // Estimated execution time in seconds
}

/**
 * Route Comparison
 */
export interface RouteComparison {
  routes: OptimizedSwapRoute[]
  bestRoute: OptimizedSwapRoute
  criteria: {
    bestPrice: OptimizedSwapRoute
    lowestGas: OptimizedSwapRoute
    lowestImpact: OptimizedSwapRoute
    fastest: OptimizedSwapRoute
  }
}

/**
 * MEV Risk Assessment
 */
export interface MEVRiskAssessment {
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskScore: number // 0-100
  threats: Array<{
    type: 'sandwich' | 'frontrun' | 'backrun' | 'slippage' | 'gas_manipulation'
    severity: 'low' | 'medium' | 'high'
    description: string
    mitigation?: string
  }>
  recommendedActions: string[]
  safeToExecute: boolean
}


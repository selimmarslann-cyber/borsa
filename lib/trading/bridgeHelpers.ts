// Bridge Helpers
// Utilities for detecting cross-chain trades and building bridge parameters
// When user tries to trade a token from a different chain, opens Bridge UI with pre-filled fields

import type { MarketRow } from '@/types/markets'
import type { ChainId } from '@/types/chain'
import { BRIDGE_CONFIG } from '@/lib/bridge/config'

/**
 * Bridge parameters for cross-chain trading
 */
export type BridgeParams = {
  fromChainId: number
  toChainId: number
  fromTokenAddress: string
  toTokenAddress: string
  suggestedAmount?: string
}

/**
 * Map numeric chain ID to ChainId type
 */
function getChainIdFromNumeric(chainId: number): ChainId | null {
  const chainMap: Record<number, ChainId> = {
    1: 'ethereum',
    56: 'bsc',
    137: 'polygon',
    42161: 'arbitrum',
    10: 'optimism',
    8453: 'base',
    324: 'zksync-era',
    101: 'solana', // Solana uses different wallet system, may need special handling
  }
  return chainMap[chainId] || null
}

/**
 * Get stablecoin address for a chain (for bridging)
 * Returns USDT or USDC address if available
 */
function getStablecoinAddress(chainId: number): string | null {
  // Common stablecoin addresses per chain
  const stablecoins: Record<number, { usdt?: string; usdc?: string }> = {
    1: { // Ethereum
      usdt: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      usdc: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    },
    56: { // BSC
      usdt: '0x55d398326f99059fF775485246999027B3197955',
      usdc: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    },
    137: { // Polygon
      usdt: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      usdc: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    },
    42161: { // Arbitrum
      usdt: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
      usdc: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8',
    },
    10: { // Optimism
      usdt: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
      usdc: '0x7F5c764cBc14f9669B88837ca1490cCa17c31607',
    },
    8453: { // Base
      usdt: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
      usdc: '0x833589fCD6eDb6E08f4C7C32D4f71b54bdA02913',
    },
    324: { // zkSync Era
      usdt: '0x493257fD37EDB34451f62EDf8D2a0C418852bA4C',
      usdc: '0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4',
    },
  }

  const chainStablecoins = stablecoins[chainId]
  if (!chainStablecoins) return null

  // Prefer USDT, fallback to USDC
  return chainStablecoins.usdt || chainStablecoins.usdc || null
}

/**
 * Build bridge parameters for a market
 * Returns null if no bridge needed (same chain)
 * 
 * @param userChainId - User's current connected chain ID (from wallet)
 * @param market - Market to trade
 * @returns BridgeParams if bridge needed, null otherwise
 */
export function buildBridgeParamsForMarket(
  userChainId: number | null | undefined,
  market: MarketRow
): BridgeParams | null {
  // If no user chain ID, assume they need to bridge (or connect wallet first)
  if (!userChainId) {
    // Could return null and show "Connect wallet" message instead
    // For now, we'll assume they want to bridge from Ethereum (most common)
    userChainId = 1
  }

  // If same chain, no bridge needed
  if (userChainId === market.chainId) {
    return null
  }

  // Get stablecoin on user's chain for bridging
  const fromTokenAddress = getStablecoinAddress(userChainId)
  if (!fromTokenAddress) {
    // No stablecoin available on user's chain - can't bridge
    return null
  }

  // For destination, use the quote token (usually USDT/USDC) if available
  // Otherwise use base token address
  const toTokenAddress = market.tokenAddress || market.id.split(':')[1] // Fallback to token address from marketId

  // Get ChainId types for bridge
  const fromChain = getChainIdFromNumeric(userChainId)
  const toChain = getChainIdFromNumeric(market.chainId)

  if (!fromChain || !toChain) {
    // Unsupported chain
    return null
  }

  return {
    fromChainId: userChainId,
    toChainId: market.chainId,
    fromTokenAddress,
    toTokenAddress,
    suggestedAmount: '100', // Default suggested amount
  }
}

/**
 * Build bridge URL with query parameters
 * Used for navigating to /bridge page with pre-filled fields
 */
export function buildBridgeUrl(params: BridgeParams): string {
  const searchParams = new URLSearchParams({
    fromChainId: params.fromChainId.toString(),
    toChainId: params.toChainId.toString(),
    fromToken: params.fromTokenAddress,
    toToken: params.toTokenAddress,
  })

  if (params.suggestedAmount) {
    searchParams.append('amount', params.suggestedAmount)
  }

  return `/bridge?${searchParams.toString()}`
}

/**
 * Check if bridge is needed for trading a market
 */
export function isBridgeNeeded(
  userChainId: number | null | undefined,
  marketChainId: number
): boolean {
  if (!userChainId) return false // Can't determine without wallet
  return userChainId !== marketChainId
}


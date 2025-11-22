// Multi-Chain Bridge Types
// Non-custodial: user funds stay in their wallet, only routed through bridge protocols

import type { ChainId } from './chain'

/**
 * Bridge Protocol Type
 */
export type BridgeProtocol = 'stargate' | 'axelar' | 'socket' | 'bungee' | 'orbiter' | 'hop' | 'across'

/**
 * Bridge Route Response
 */
export interface BridgeRoute {
  routeId: string
  fromChain: ChainId
  toChain: ChainId
  fromToken: {
    address: string
    symbol: string
    decimals: number
    amount: string // Amount to bridge
  }
  toToken: {
    address: string
    symbol: string
    decimals: number
    amount: string // Estimated amount to receive
  }
  protocol: BridgeProtocol
  protocolName: string // Human-readable name
  estimatedReceived: string // Estimated amount after fees
  feeAmount: string // Bridge fee
  feeToken: string
  estimatedTime: number // Estimated time in seconds
  txData: {
    to: string // Target contract address
    data: string // Encoded function call
    value: string // Native token value (if needed)
    gasLimit?: string
    gasPrice?: string
  }
  minAmount?: string // Minimum amount to bridge
  maxAmount?: string // Maximum amount to bridge
}

/**
 * Bridge Quote Request
 */
export interface BridgeQuoteRequest {
  fromChainId: ChainId | number
  toChainId: ChainId | number
  fromTokenAddress: string
  toTokenAddress: string
  amount: string // Amount in smallest unit (wei)
  userAddress?: string // User wallet address
}

/**
 * Bridge Token Info
 */
export interface BridgeToken {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI?: string
  chainId: number
  isNative?: boolean // Native token (ETH, BNB, etc.)
}

/**
 * Supported Chain Info for Bridge
 */
export interface BridgeChain {
  chainId: number
  name: string
  chainIdHex?: string
  rpcUrl?: string
  explorerUrl?: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
}


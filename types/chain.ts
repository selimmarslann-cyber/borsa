// Multi-Chain Support Types
// Non-custodial exchange: multi-chain market data and token metadata

/**
 * Supported Blockchain Networks
 */
export type ChainId =
  | 'ethereum'       // Ethereum Mainnet
  | 'bsc'            // Binance Smart Chain
  | 'polygon'        // Polygon
  | 'arbitrum'       // Arbitrum One
  | 'optimism'       // Optimism
  | 'base'           // Base
  | 'zksync-era'     // zkSync Era
  | 'solana'         // Solana

/**
 * Chain Metadata
 */
export interface Chain {
  id: ChainId
  name: string
  symbol: string
  chainId: number // Network chain ID
  rpcUrl: string
  explorerUrl: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
}

/**
 * Token Metadata (Multi-chain)
 */
export interface TokenMetadata {
  address: string // Token contract address
  chain: ChainId
  symbol: string
  name: string
  decimals: number
  logoURI?: string
  coingeckoId?: string
  tags?: string[]
}

/**
 * Market Pair (Multi-chain)
 */
export interface MarketPair {
  id: string
  chain: ChainId
  token0: TokenMetadata // Base token
  token1: TokenMetadata // Quote token (usually USDT/USDC)
  pairAddress?: string // DEX pair contract address
  dexName?: string // DEX name (Uniswap, PancakeSwap, etc.)
  liquidityUsd?: number
  volume24hUsd?: number
  priceChange24h?: number
  reserve0?: string
  reserve1?: string
  timestamp?: number
}

/**
 * Multi-chain Market Data Source
 */
export type MarketDataSource = 'dexscreener' | 'geckoterminal' | '1inch' | 'custom'


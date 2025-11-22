// Token and Pool Registry Types
// Data models for token and pool registry

/**
 * Token Entry
 * Represents a token across multiple chains
 */
export interface TokenEntry {
  id: string // CoinGecko ID (e.g., "bitcoin")
  symbol: string // Token symbol (e.g., "BTC")
  name: string // Token name (e.g., "Bitcoin")
  chains: Array<{
    chainId: number
    address: string | null // null if native token
  }>
  logoUrl?: string
  marketCap?: number
  rank?: number
  priceUsd?: number
  priceChange24h?: number
}

/**
 * Pool Entry
 * Represents a DEX liquidity pool/pair
 */
export interface PoolEntry {
  id: string // Pool ID (unique)
  chainId: number
  dexName: string // DEX name (e.g., "uniswap-v2", "pancakeswap")
  pairAddress: string // Pool/pair contract address
  baseToken: {
    symbol: string
    address: string
    decimals: number
    name?: string
  }
  quoteToken: {
    symbol: string
    address: string
    decimals: number
    name?: string
  }
  tokenAddress?: string // Base token address (for convenience)
  liquidityUsd?: number
  volume24hUsd?: number
  feeTierBps?: number // Fee tier in basis points (e.g., 30 = 0.3%)
  reserve0?: string // Base token reserve
  reserve1?: string // Quote token reserve
  price?: number // Current price (base/quote)
  priceChange24h?: number
  createdAt?: number // Unix timestamp
}

/**
 * Market Entry
 * Combined token + pool data for market list
 */
export interface MarketEntry {
  symbol: string
  name: string
  rank?: number
  logoUrl?: string
  price: number
  priceChange24h: number
  volume24h: number
  liquidityUsd: number
  bestDexName: string
  bestPoolAddress: string
  chainId: number
  tokenAddress?: string // Token contract address for routing
  riskScore?: number
  riskLevel?: 'low' | 'medium' | 'high'
}


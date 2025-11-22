// Markets API Types
// Canonical types for the stable markets endpoint

/**
 * Supported chain filter values
 */
export type MarketChain = 
  | 'all'
  | 'ethereum'
  | 'bsc'
  | 'arbitrum'
  | 'solana'
  | 'base'
  | 'optimism'
  | 'polygon'
  | 'zksync'

/**
 * Market tab filter values
 */
export type MarketTab = 'top50' | 'gainers' | 'losers' | 'new'

/**
 * Risk level for market assessment
 */
export type MarketRisk = 'Low' | 'Medium' | 'High' | null

/**
 * Canonical MarketRow - stable structure returned by /api/markets/top-50
 * This is the single source of truth for market data in the frontend
 */
export interface MarketRow {
  // Stable identifiers
  id: string                    // Stable ID for React key (e.g., "ethereum:0x123...")
  symbol: string                // Trading pair symbol (e.g., "BTC/USDT")
  baseSymbol: string            // Base token symbol (e.g., "BTC")
  quoteSymbol: string           // Quote token symbol (e.g., "USDT")
  name: string                  // Token name (e.g., "Bitcoin")
  
  // Price data
  price: number                 // Current price in USD
  change24h: number             // 24h price change percentage
  
  // Volume & liquidity
  volume24h: number             // 24h volume in USD
  liquidityUsd: number | null   // Total liquidity in USD (null if unavailable)
  
  // Chain & DEX info
  chain: string                 // Chain identifier (e.g., "ethereum", "solana")
  chainName: string             // Chain display name (e.g., "Ethereum", "Solana")
  chainId: number               // Numeric chain ID (e.g., 1, 56, 101, 42161)
  dex: string | null            // DEX name (e.g., "uniswap-v3", "raydium") or null
  
  // Risk assessment
  risk: MarketRisk              // Risk level or null if not assessed
  
  // Metadata
  listedAt: string | null       // ISO date string when token was listed (null if unknown)
  
  // Optional fields for UI
  logoUrl?: string              // Token logo URL
  tokenAddress?: string         // Token contract address
  pairAddress?: string          // DEX pair address
}

/**
 * API Response structure for /api/markets/top-50
 */
export interface MarketsResponse {
  markets: MarketRow[]
  total: number
  stale?: boolean               // true if serving cached data due to upstream failure
  error?: string                // Error message if stale=true
  cached?: boolean              // true if response was served from cache
  timestamp?: number            // Unix timestamp of data
}

/**
 * Internal cache entry structure
 */
export interface MarketsCacheEntry {
  data: MarketRow[]
  timestamp: number             // Unix timestamp when cached
  ttlMs: number                 // Time to live in milliseconds
}


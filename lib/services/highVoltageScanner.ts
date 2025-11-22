// High Voltage Scanner Service
// Multi-chain high-risk/high-reward token scanner
// Fetches from external providers, calculates ROI, risk scores, pump status, whale activity
// Enforces single canonical pair per token

import type { HighVoltageToken, PumpStatus } from '@/types/highVoltage'
import type { MarketRow } from '@/types/markets'

/**
 * Chain ID mapping for API calls
 */
const CHAIN_ID_MAP: Record<string, number> = {
  all: 0,
  ethereum: 1,
  bsc: 56,
  polygon: 137,
  arbitrum: 42161,
  optimism: 10,
  base: 8453,
  'zksync-era': 324,
  zksync: 324,
  solana: 101,
  avalanche: 43114,
  ton: -1, // TON not easily supported yet
}

/**
 * Chain name mapping
 */
const CHAIN_NAME_MAP: Record<string, string> = {
  ethereum: 'Ethereum',
  bsc: 'BSC',
  polygon: 'Polygon',
  arbitrum: 'Arbitrum',
  optimism: 'Optimism',
  base: 'Base',
  zksync: 'zkSync',
  'zksync-era': 'zkSync Era',
  solana: 'Solana',
  avalanche: 'Avalanche',
}

/**
 * DexScreener chain name mapping
 */
const DEXSCREENER_CHAIN_MAP: Record<string, string> = {
  ethereum: 'ethereum',
  bsc: 'bsc',
  polygon: 'polygon',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  base: 'base',
  zksync: 'zksync',
  'zksync-era': 'zksync',
  solana: 'solana',
  avalanche: 'avalanche',
}

/**
 * Scanner parameters
 */
export type HighVoltageScannerParams = {
  chain?: string          // "all" | "ethereum" | "bsc" | "solana" ...
  timeframe?: "5m" | "15m" | "1h" | "4h" | "24h"
  minLiquidityUsd?: number
  riskFilter?: "Low" | "Medium" | "High" | "All"
}

/**
 * DexScreener API response types
 */
interface DexScreenerPair {
  chainId: string
  dexId: string
  url: string
  pairAddress: string
  baseToken: {
    address: string
    name: string
    symbol: string
  }
  quoteToken: {
    address: string
    name: string
    symbol: string
  }
  priceNative: string
  priceUsd: string
  txns: {
    m5: { buys: number; sells: number }
    h1: { buys: number; sells: number }
    h6: { buys: number; sells: number }
    h24: { buys: number; sells: number }
  }
  volume: {
    h24: number
    h6: number
    h1: number
    m5: number
  }
  priceChange: {
    m5: number
    h1: number
    h6: number
    h24: number
  }
  liquidity?: {
    usd?: number
    base?: number
    quote?: number
  }
  fdv?: number
  pairCreatedAt?: number
}

interface DexScreenerResponse {
  schemaVersion: string
  pairs: DexScreenerPair[] | null
}

/**
 * Logger utility
 */
const logger = {
  error: (tag: string, message: string, error?: unknown) => {
    console.error(`[${tag}] ${message}`, error || '')
  },
  warn: (tag: string, message: string) => {
    console.warn(`[${tag}] ${message}`)
  },
  info: (tag: string, message: string) => {
    console.log(`[${tag}] ${message}`)
  },
}

/**
 * High Voltage Scanner Service
 * Scans multiple chains for high-risk/high-reward tokens
 */
export class HighVoltageScanner {
  private readonly dexScreenerBaseUrl = 'https://api.dexscreener.com/latest/dex'
  private readonly requestTimeout = 10_000 // 10 seconds

  /**
   * Scan High Voltage tokens across chains
   * Returns empty array on error (never throws)
   */
  async scanHighVoltageTokens(
    params: HighVoltageScannerParams
  ): Promise<HighVoltageToken[]> {
    try {
      const chain = params.chain || 'all'
      const timeframe = params.timeframe || '1h'

      if (chain === 'all') {
        return await this.scanAllChains(timeframe, params)
      }

      const tokens = await this.scanChain(chain, timeframe, params)
      return this.applyFilters(tokens, params)
    } catch (error) {
      logger.error('HighVoltageScanner', 'Error scanning tokens', error)
      return []
    }
  }

  /**
   * Scan all supported chains
   */
  private async scanAllChains(
    timeframe: string,
    params: HighVoltageScannerParams
  ): Promise<HighVoltageToken[]> {
    const chains: string[] = [
      'ethereum',
      'bsc',
      'arbitrum',
      'solana',
      'base',
      'optimism',
      'polygon',
      'zksync',
    ]

    // Fetch in parallel
    const promises = chains.map((chain) =>
      this.scanChain(chain, timeframe, params).catch(() => [])
    )

    const results = await Promise.all(promises)
    const allTokens = results.flat()

    // Enforce single canonical pair per token
    const uniqueTokens = this.selectCanonicalPairs(allTokens)

    return this.applyFilters(uniqueTokens, params)
  }

  /**
   * Scan a specific chain
   */
  private async scanChain(
    chain: string,
    timeframe: string,
    params: HighVoltageScannerParams
  ): Promise<HighVoltageToken[]> {
    const chainId = CHAIN_ID_MAP[chain]
    if (!chainId || chainId < 0) {
      logger.warn('HighVoltageScanner', `Unsupported chain: ${chain}`)
      return []
    }

    // Fetch gainers and new tokens from DexScreener
    const [gainers, newTokens] = await Promise.all([
      this.fetchGainers(chain),
      this.fetchNewTokens(chain),
    ])

    const allPairs = [...gainers, ...newTokens]
    
    // Normalize to HighVoltageToken
    const tokens = this.normalizePairs(allPairs, chain, timeframe)

    return tokens
  }

  /**
   * Fetch gainers from DexScreener
   */
  private async fetchGainers(chain: string): Promise<DexScreenerPair[]> {
    try {
      const dexChain = DEXSCREENER_CHAIN_MAP[chain] || chain
      
      // Use DexScreener's search endpoint with popular high-volatility tokens
      const popularSymbols = this.getPopularHighVolatilitySymbols(chain)
      const allPairs: DexScreenerPair[] = []

      // Limit to avoid rate limits
      const symbolsToFetch = popularSymbols.slice(0, 20)

      for (const symbol of symbolsToFetch) {
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

          const response = await fetch(
            `${this.dexScreenerBaseUrl}/search?q=${encodeURIComponent(symbol)}`,
            {
              headers: { Accept: 'application/json' },
              cache: 'no-store',
              signal: controller.signal,
            }
          )

          clearTimeout(timeoutId)

          if (!response.ok) continue

          const data: DexScreenerResponse = await response.json()
          if (!data.pairs || data.pairs.length === 0) continue

          // Filter by chain and high ROI
          const chainPairs = data.pairs.filter(
            (p) =>
              (p.chainId === dexChain || p.chainId === dexChain.toLowerCase()) &&
              (p.priceChange?.h24 || 0) > 10 && // At least 10% 24h gain
              (p.volume?.h24 || 0) > 1000 // Minimum volume
          )

          allPairs.push(...chainPairs)
        } catch (error) {
          // Silently continue on individual token fetch errors
          continue
        }
      }

      return allPairs
    } catch (error) {
      logger.error('HighVoltageScanner', 'Error fetching gainers', error)
      return []
    }
  }

  /**
   * Fetch new tokens from DexScreener
   */
  private async fetchNewTokens(chain: string): Promise<DexScreenerPair[]> {
    try {
      const dexChain = DEXSCREENER_CHAIN_MAP[chain] || chain
      
      // For new tokens, we can use DexScreener's search with time-based filtering
      // Or fetch from their new pairs endpoint if available
      // For now, we'll use a similar approach to gainers but filter by pairCreatedAt
      
      const popularSymbols = this.getPopularHighVolatilitySymbols(chain)
      const allPairs: DexScreenerPair[] = []
      const now = Date.now()
      const oneDayAgo = now - 24 * 60 * 60 * 1000

      const symbolsToFetch = popularSymbols.slice(0, 15)

      for (const symbol of symbolsToFetch) {
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

          const response = await fetch(
            `${this.dexScreenerBaseUrl}/search?q=${encodeURIComponent(symbol)}`,
            {
              headers: { Accept: 'application/json' },
              cache: 'no-store',
              signal: controller.signal,
            }
          )

          clearTimeout(timeoutId)

          if (!response.ok) continue

          const data: DexScreenerResponse = await response.json()
          if (!data.pairs || data.pairs.length === 0) continue

          // Filter by chain and new listings (within 24h)
          const chainPairs = data.pairs.filter(
            (p) =>
              (p.chainId === dexChain || p.chainId === dexChain.toLowerCase()) &&
              p.pairCreatedAt &&
              p.pairCreatedAt * 1000 > oneDayAgo &&
              (p.volume?.h24 || 0) > 500 // Minimum volume for new tokens
          )

          allPairs.push(...chainPairs)
        } catch (error) {
          continue
        }
      }

      return allPairs
    } catch (error) {
      logger.error('HighVoltageScanner', 'Error fetching new tokens', error)
      return []
    }
  }

  /**
   * Get popular high-volatility token symbols per chain
   */
  private getPopularHighVolatilitySymbols(chain: string): string[] {
    const symbols: Record<string, string[]> = {
      ethereum: ['PEPE', 'SHIB', 'FLOKI', 'DOGE', 'WIF', 'BONK', 'MEME', 'DEGEN', 'MOON', 'PUMP'],
      bsc: ['PEPE', 'SHIB', 'FLOKI', 'DOGE', 'BABYDOGE', 'SAFEMOON', 'MOON', 'PUMP', 'RISE', 'GAIN'],
      solana: ['BONK', 'WIF', 'POPCAT', 'MYRO', 'SAMO', 'COPE', 'STEP', 'RAY', 'ORCA', 'JUP'],
      arbitrum: ['GMX', 'MAGIC', 'GRAIL', 'RDNT', 'ARB', 'MOON', 'PUMP'],
      base: ['DEGEN', 'BRETT', 'MOON', 'PUMP', 'BASE'],
      optimism: ['OP', 'VELO', 'SNX', 'MOON', 'PUMP'],
      polygon: ['MATIC', 'QUICK', 'SUSHI', 'MOON', 'PUMP'],
      zksync: ['ZK', 'MOON', 'PUMP'],
    }

    return symbols[chain] || symbols.ethereum
  }

  /**
   * Normalize DexScreener pairs to HighVoltageToken
   * Calculate ROI metrics, risk score, pump status, whale activity
   */
  private normalizePairs(
    pairs: DexScreenerPair[],
    chain: string,
    timeframe: string
  ): HighVoltageToken[] {
    return pairs.map((pair) => {
      const price = parseFloat(pair.priceUsd) || 0
      const change24h = pair.priceChange?.h24 || 0
      const volume24h = pair.volume?.h24 || 0
      const liquidityUsd = pair.liquidity?.usd || null

      // Generate stable marketId: chainId:tokenAddress:quoteSymbol
      const chainId = CHAIN_ID_MAP[chain] || 1
      const marketId = `${chainId}:${pair.baseToken.address.toLowerCase()}:${pair.quoteToken.symbol}`

      // Calculate ROI metrics
      const roi5m = pair.priceChange?.m5 || 0
      const roi15m = roi5m * 3 // Approximate 15m from 5m
      const roi1h = pair.priceChange?.h1 || 0
      const roi24h = change24h

      // Calculate volumes
      const volume5m = pair.volume?.m5 || 0
      const volume1h = pair.volume?.h1 || 0

      // Check if new token (listed within 24h)
      const now = Date.now()
      const oneDayAgo = now - 24 * 60 * 60 * 1000
      const newToken = pair.pairCreatedAt
        ? pair.pairCreatedAt * 1000 > oneDayAgo
        : false

      // Calculate NEX Risk Score (0-100)
      const nexRiskScore = this.calculateRiskScore(
        pair,
        liquidityUsd,
        volume24h,
        change24h
      )

      // Determine pump status
      const pumpStatus = this.determinePumpStatus(roi5m, roi1h, roi24h, nexRiskScore, liquidityUsd)

      // Determine whale activity
      const whaleActivity = this.determineWhaleActivity(pair)

      // Calculate risk level
      const risk = this.calculateRiskLevel(nexRiskScore, liquidityUsd)

      // Format listed date
      const listedAt = pair.pairCreatedAt
        ? new Date(pair.pairCreatedAt * 1000).toISOString()
        : null

      const token: HighVoltageToken = {
        id: marketId,
        symbol: `${pair.baseToken.symbol}/${pair.quoteToken.symbol}`,
        baseSymbol: pair.baseToken.symbol,
        quoteSymbol: pair.quoteToken.symbol,
        name: pair.baseToken.name,
        price,
        change24h,
        volume24h,
        liquidityUsd,
        chain: chain.toLowerCase(),
        chainName: CHAIN_NAME_MAP[chain] || chain,
        chainId,
        dex: pair.dexId || null,
        risk,
        listedAt,
        // High Voltage specific fields
        roi5m,
        roi15m,
        roi1h,
        roi24h,
        volume5m,
        volume1h,
        newToken,
        nexRiskScore,
        pumpStatus,
        whaleActivity,
        // Optional fields
        logoUrl: `https://assets.dexscreener.com/blockchains/${pair.chainId}/assets/${pair.baseToken.address}/logo.png`,
        tokenAddress: pair.baseToken.address,
        pairAddress: pair.pairAddress,
      }

      return token
    })
  }

  /**
   * Calculate NEX Risk Score (0-100)
   * Higher score = higher risk
   */
  private calculateRiskScore(
    pair: DexScreenerPair,
    liquidityUsd: number | null,
    volume24h: number,
    change24h: number
  ): number {
    let score = 50 // Base score

    // Contract age (younger = riskier)
    if (pair.pairCreatedAt) {
      const ageDays = (Date.now() - pair.pairCreatedAt * 1000) / (24 * 60 * 60 * 1000)
      if (ageDays < 1) score += 20
      else if (ageDays < 7) score += 10
      else if (ageDays < 30) score += 5
    } else {
      score += 15 // Unknown age = risky
    }

    // Liquidity (lower = riskier)
    if (liquidityUsd === null || liquidityUsd === 0) {
      score += 25
    } else if (liquidityUsd < 10_000) {
      score += 20
    } else if (liquidityUsd < 50_000) {
      score += 10
    } else if (liquidityUsd < 100_000) {
      score += 5
    }

    // Volume vs liquidity ratio (suspicious patterns)
    if (liquidityUsd && volume24h > 0) {
      const volumeToLiquidityRatio = volume24h / liquidityUsd
      if (volumeToLiquidityRatio > 10) {
        score += 15 // Very high volume relative to liquidity = suspicious
      }
    }

    // Extreme volatility (very high short-term changes)
    const volatility = Math.abs(change24h)
    if (volatility > 500) score += 15
    else if (volatility > 200) score += 10
    else if (volatility > 100) score += 5

    // Clamp between 0-100
    return Math.min(100, Math.max(0, score))
  }

  /**
   * Determine pump status
   */
  private determinePumpStatus(
    roi5m: number,
    roi1h: number,
    roi24h: number,
    riskScore: number,
    liquidityUsd: number | null
  ): PumpStatus {
    // Live pump: strong short-term ROI
    if (roi5m > 20 || (roi1h > 30 && roi5m > 10)) {
      return 'live'
    }

    // Rug risk: very high risk score + low liquidity
    if (riskScore > 80 && (liquidityUsd === null || liquidityUsd < 50_000)) {
      return 'rug_risk'
    }

    // Cooldown: strong 24h but flat/negative recent
    if (roi24h > 50 && roi1h < 5 && roi5m < 2) {
      return 'cooldown'
    }

    return 'normal'
  }

  /**
   * Determine whale activity
   */
  private determineWhaleActivity(pair: DexScreenerPair): "none" | "light" | "heavy" {
    const txns24h = pair.txns?.h24 || { buys: 0, sells: 0 }
    const totalTxns = txns24h.buys + txns24h.sells

    // Heavy: many transactions or high volume
    if (totalTxns > 100 || (pair.volume?.h24 || 0) > 1_000_000) {
      return 'heavy'
    }

    // Light: some activity
    if (totalTxns > 20 || (pair.volume?.h24 || 0) > 100_000) {
      return 'light'
    }

    return 'none'
  }

  /**
   * Calculate risk level from risk score
   */
  private calculateRiskLevel(
    riskScore: number,
    liquidityUsd: number | null
  ): "Low" | "Medium" | "High" | null {
    if (riskScore >= 70) return 'High'
    if (riskScore >= 40) return 'Medium'
    if (riskScore >= 20) return 'Low'
    return null
  }

  /**
   * Select canonical pair per token (enforce one pair per base token on same chain)
   * Choose highest liquidity, then highest volume
   */
  private selectCanonicalPairs(tokens: HighVoltageToken[]): HighVoltageToken[] {
    const seen = new Map<string, HighVoltageToken>()

    for (const token of tokens) {
      // Key: chainId:baseSymbol (not address, as same token might have different addresses)
      const key = `${token.chainId}:${token.baseSymbol.toLowerCase()}`

      const existing = seen.get(key)

      if (!existing) {
        seen.set(key, token)
      } else {
        // Choose better pair: higher liquidity, then higher volume
        const existingScore = (existing.liquidityUsd || 0) * 0.7 + existing.volume24h * 0.3
        const currentScore = (token.liquidityUsd || 0) * 0.7 + token.volume24h * 0.3

        if (currentScore > existingScore) {
          seen.set(key, token)
        }
      }
    }

    return Array.from(seen.values())
  }

  /**
   * Apply filters to tokens
   */
  private applyFilters(
    tokens: HighVoltageToken[],
    params: HighVoltageScannerParams
  ): HighVoltageToken[] {
    let filtered = [...tokens]

    // Min liquidity filter
    if (params.minLiquidityUsd !== undefined && params.minLiquidityUsd > 0) {
      filtered = filtered.filter(
        (t) => (t.liquidityUsd || 0) >= params.minLiquidityUsd!
      )
    }

    // Risk filter
    if (params.riskFilter && params.riskFilter !== 'All') {
      filtered = filtered.filter((t) => t.risk === params.riskFilter)
    }

    return filtered
  }
}

// Singleton instance
export const highVoltageScanner = new HighVoltageScanner()

/**
 * Main export function
 */
export async function scanHighVoltageTokens(
  params: HighVoltageScannerParams
): Promise<HighVoltageToken[]> {
  return highVoltageScanner.scanHighVoltageTokens(params)
}


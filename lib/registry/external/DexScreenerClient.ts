// DexScreener Client
// Fetches pool/pair data from DexScreener API

import type { PoolEntry } from '../types'

/**
 * DexScreener Client
 * Fetches pool/pair data from DexScreener API
 */
export class DexScreenerClient {
  private baseUrl = 'https://api.dexscreener.com/latest/dex'

  /**
   * Chain ID mapping (DexScreener network names to chain IDs)
   */
  private chainMap: Record<string, number> = {
    ethereum: 1,
    bsc: 56,
    polygon: 137,
    arbitrum: 42161,
    optimism: 10,
    base: 8453,
    zksync: 324,
  }

  /**
   * Fetch pools for a token by symbol
   */
  async fetchPoolsForToken(symbol: string): Promise<PoolEntry[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search?q=${encodeURIComponent(symbol)}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error(`DexScreener API error: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.pairs || data.pairs.length === 0) {
        return []
      }

      // Map DexScreener response to PoolEntry format
      const pools: PoolEntry[] = data.pairs
        .filter((pair: any) => {
          // Filter out pairs that don't have required data
          return pair.baseToken && pair.quoteToken && pair.pairAddress
        })
        .map((pair: any, index: number) => {
          const chainId = this.chainMap[pair.chainId?.toLowerCase()] || 1

          return {
            id: `${chainId}-${pair.pairAddress}-${index}`,
            chainId,
            dexName: pair.dexId || 'unknown',
            pairAddress: pair.pairAddress,
            baseToken: {
              symbol: pair.baseToken.symbol?.toUpperCase() || '',
              address: pair.baseToken.address || '',
              decimals: pair.baseToken.decimals || 18,
              name: pair.baseToken.name,
            },
            quoteToken: {
              symbol: pair.quoteToken.symbol?.toUpperCase() || '',
              address: pair.quoteToken.address || '',
              decimals: pair.quoteToken.decimals || 18,
              name: pair.quoteToken.name,
            },
            liquidityUsd: parseFloat(pair.liquidity?.usd || '0'),
            volume24hUsd: parseFloat(pair.volume?.h24 || '0'),
            feeTierBps: 30, // Default 0.3% (can be extracted from pair if available)
            price: parseFloat(pair.priceUsd || pair.priceNative || '0'),
            priceChange24h: parseFloat(pair.priceChange?.h24 || '0'),
            createdAt: pair.pairCreatedAt ? new Date(pair.pairCreatedAt).getTime() / 1000 : undefined,
          }
        })

      console.log(`DexScreenerClient: Fetched ${pools.length} pools for ${symbol}`)
      return pools
    } catch (error) {
      console.error(`Error fetching pools for ${symbol} from DexScreener:`, error)
      // Return empty array on error (caller can handle fallback)
      return []
    }
  }

  /**
   * Fetch pools for multiple tokens (batch)
   */
  async fetchPoolsForTokens(symbols: string[]): Promise<Map<string, PoolEntry[]>> {
    const poolsMap = new Map<string, PoolEntry[]>()

    // Fetch in parallel (but limit concurrency to avoid rate limits)
    const batchSize = 5
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize)
      const promises = batch.map(async (symbol) => {
        const pools = await this.fetchPoolsForToken(symbol)
        return { symbol, pools }
      })

      const results = await Promise.all(promises)
      for (const { symbol, pools } of results) {
        poolsMap.set(symbol, pools)
      }

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < symbols.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }

    return poolsMap
  }
}

// Singleton instance
export const dexscreenerClient = new DexScreenerClient()


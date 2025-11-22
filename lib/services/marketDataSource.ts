// Market Data Source Service
// Fetches and normalizes market data from external providers
// Never throws - always returns [] on error to ensure stable API
//
// ARCHITECTURE NOTES:
// - Markets data is cached (marketsCache) to avoid slow external calls
// - Each market fetch feeds tick store for building klines from our own data
// - All external API calls go through this service (no direct fetches in components)

import type { MarketRow, MarketChain } from '@/types/markets'
import { tickStore } from '@/lib/klines/tickStore'

/**
 * Chain ID mapping for API calls
 */
const CHAIN_ID_MAP: Record<string, number> = {
  ethereum: 1,
  bsc: 56,
  polygon: 137,
  arbitrum: 42161,
  optimism: 10,
  base: 8453,
  'zksync-era': 324,
  zksync: 324,
  solana: 101,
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
}

/**
 * Popular token symbols per chain for search
 */
const POPULAR_SYMBOLS: Record<number, string[]> = {
  1: ['ETH', 'USDT', 'USDC', 'WBTC', 'DAI', 'LINK', 'UNI', 'AAVE', 'MATIC', 'SHIB', 'APE', 'PEPE', 'FLOKI', 'DOGE', 'WETH'],
  56: ['BNB', 'USDT', 'USDC', 'BUSD', 'CAKE', 'ETH', 'BTCB', 'ADA', 'DOT', 'XRP', 'DOGE', 'SHIB', 'FLOKI'],
  42161: ['ARB', 'ETH', 'USDT', 'USDC', 'WBTC', 'GMX', 'MAGIC', 'GRAIL', 'RDNT'],
  137: ['MATIC', 'USDT', 'USDC', 'WETH', 'WBTC', 'QUICK', 'SUSHI', 'AAVE'],
  10: ['OP', 'ETH', 'USDT', 'USDC', 'WBTC', 'SNX', 'VELO'],
  8453: ['ETH', 'USDC', 'USDT', 'WBTC', 'DEGEN', 'BRETT'],
  324: ['ETH', 'USDC', 'USDT', 'WBTC'],
  101: ['SOL', 'USDT', 'USDC', 'BONK', 'WIF', 'JUP', 'RAY', 'ORCA', 'MNGO', 'SAMO', 'COPE', 'STEP', 'SRM', 'FIDA', 'MAPS'],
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
 * Logger utility for tagged messages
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
 * Market Data Source Service
 * Fetches from DexScreener and normalizes to MarketRow
 * Feeds tick store for building klines from our own data
 */
export class MarketDataSource {
  private readonly dexScreenerBaseUrl = 'https://api.dexscreener.com/latest/dex'
  private readonly requestTimeout = 10_000 // 10 seconds

  /**
   * Fetch markets for a specific chain and tab
   * Returns empty array on error (never throws)
   * Automatically feeds tick store with price data
   */
  async fetchMarkets(chain: MarketChain, tab: string): Promise<MarketRow[]> {
    try {
      if (chain === 'all') {
        return await this.fetchAllChains(tab)
      }

      const chainId = CHAIN_ID_MAP[chain]
      if (!chainId) {
        logger.warn('MarketDataSource', `Unknown chain: ${chain}`)
        return []
      }

      const pairs = await this.fetchDexScreenerPairs(chainId)
      const markets = this.normalizePairs(pairs, chain)

      return this.filterAndSort(markets, tab)
    } catch (error) {
      logger.error('MarketDataSource', 'Error fetching markets', error)
      return []
    }
  }

  /**
   * Fetch markets for all chains
   */
  private async fetchAllChains(tab: string): Promise<MarketRow[]> {
    const allChains: MarketChain[] = [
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
    const promises = allChains.map((chain) =>
      this.fetchMarkets(chain, tab).catch(() => [])
    )

    const results = await Promise.all(promises)
    const allMarkets = results.flat()

    // Remove duplicates by symbol+chain
    const uniqueMarkets = this.deduplicateMarkets(allMarkets)

    // Sort by volume and take top 50
    return uniqueMarkets
      .filter((m) => m.volume24h > 0)
      .sort((a, b) => b.volume24h - a.volume24h)
      .slice(0, 50)
  }

  /**
   * Fetch pairs from DexScreener for a specific chain
   */
  private async fetchDexScreenerPairs(chainId: number): Promise<DexScreenerPair[]> {
    const popularSymbols = POPULAR_SYMBOLS[chainId] || []
    const allPairs: DexScreenerPair[] = []

    // Fetch pairs for popular tokens (limit to 15 to avoid rate limits)
    const symbolsToFetch = popularSymbols.slice(0, 15)

    for (const symbol of symbolsToFetch) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

        const response = await fetch(
          `${this.dexScreenerBaseUrl}/search?q=${encodeURIComponent(symbol)}`,
          {
            headers: {
              Accept: 'application/json',
            },
            cache: 'no-store',
            signal: controller.signal,
          }
        )

        clearTimeout(timeoutId)

        if (!response.ok) {
          continue
        }

        const data: DexScreenerResponse = await response.json()
        if (!data.pairs || data.pairs.length === 0) {
          continue
        }

        // Filter by chain
        const chainName = this.getChainNameForChainId(chainId)
        const chainPairs = data.pairs.filter(
          (p) =>
            p.chainId === chainName || p.chainId === chainName.toLowerCase()
        )

        if (chainPairs.length > 0) {
          // Get best pair (highest liquidity + volume score)
          const bestPair = chainPairs
            .filter((p) => {
              const quote = p.quoteToken.symbol.toLowerCase()
              return quote === 'usdt' || quote === 'usdc' || quote === 'busd'
            })
            .sort((a, b) => {
              const scoreA =
                (a.liquidity?.usd || 0) * 0.7 + a.volume.h24 * 0.3
              const scoreB =
                (b.liquidity?.usd || 0) * 0.7 + b.volume.h24 * 0.3
              return scoreB - scoreA
            })[0]

          if (bestPair && bestPair.volume.h24 > 1000) {
            // Minimum volume filter
            allPairs.push(bestPair)
          }
        }
      } catch (error) {
        // Silently continue on individual token fetch errors
        continue
      }
    }

    // Remove duplicates by pair address
    const uniquePairs = Array.from(
      new Map(allPairs.map((p) => [p.pairAddress, p])).values()
    )

    return uniquePairs
  }

  /**
   * Normalize DexScreener pairs to MarketRow format
   * Feeds tick store with price data for building klines
   */
  private normalizePairs(
    pairs: DexScreenerPair[],
    chain: MarketChain
  ): MarketRow[] {
    return pairs.map((pair) => {
      const price = parseFloat(pair.priceUsd) || 0
      const change24h = pair.priceChange.h24 || 0
      const volume24h = pair.volume.h24 || 0
      const liquidityUsd = pair.liquidity?.usd || null

      // Generate stable ID (marketId format: "chain:tokenAddress:quoteSymbol")
      const id = `${chain}:${pair.baseToken.address.toLowerCase()}:${pair.quoteToken.symbol}`

      // Calculate risk level based on liquidity and volume
      const risk = this.calculateRisk(liquidityUsd, volume24h)

      // Format listed date
      const listedAt = pair.pairCreatedAt
        ? new Date(pair.pairCreatedAt * 1000).toISOString()
        : null

      const market: MarketRow = {
        id,
        symbol: `${pair.baseToken.symbol}/${pair.quoteToken.symbol}`,
        baseSymbol: pair.baseToken.symbol,
        quoteSymbol: pair.quoteToken.symbol,
        name: pair.baseToken.name,
        price,
        change24h,
        volume24h,
        liquidityUsd,
        chain,
        dex: pair.dexId || null,
        risk,
        listedAt,
        // Optional fields
        logoUrl: `https://assets.dexscreener.com/blockchains/${pair.chainId}/assets/${pair.baseToken.address}/logo.png`,
        tokenAddress: pair.baseToken.address,
        chainId: CHAIN_ID_MAP[chain],
        pairAddress: pair.pairAddress,
      }

      // Feed tick store with current price
      // This allows us to build klines from our own data when external providers don't have it
      if (price > 0) {
        try {
          tickStore.addTick(id, price, volume24h)
        } catch (error) {
          // Silently fail if tickStore not available (shouldn't happen)
        }
      }

      return market
    })
  }

  /**
   * Filter and sort markets based on tab
   */
  private filterAndSort(markets: MarketRow[], tab: string): MarketRow[] {
    switch (tab) {
      case 'gainers':
        return markets
          .filter((m) => m.change24h > 0)
          .sort((a, b) => b.change24h - a.change24h)

      case 'losers':
        return markets
          .filter((m) => m.change24h < 0)
          .sort((a, b) => a.change24h - b.change24h)

      case 'new':
        // Sort by listedAt (newest first) or by liquidity (new tokens often have lower liquidity)
        return markets
          .filter((m) => m.listedAt !== null)
          .sort((a, b) => {
            if (a.listedAt && b.listedAt) {
              return new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime()
            }
            return (a.liquidityUsd || 0) - (b.liquidityUsd || 0)
          })
          .slice(0, 20)

      case 'top50':
      default:
        // Sort by volume descending
        return markets
          .filter((m) => m.volume24h > 0)
          .sort((a, b) => b.volume24h - a.volume24h)
          .slice(0, 50)
    }
  }

  /**
   * Remove duplicate markets (same symbol + chain)
   */
  private deduplicateMarkets(markets: MarketRow[]): MarketRow[] {
    const seen = new Map<string, MarketRow>()

    for (const market of markets) {
      const key = `${market.symbol}:${market.chain}`
      const existing = seen.get(key)

      if (!existing || market.volume24h > existing.volume24h) {
        seen.set(key, market)
      }
    }

    return Array.from(seen.values())
  }

  /**
   * Calculate risk level based on liquidity and volume
   */
  private calculateRisk(
    liquidityUsd: number | null,
    volume24h: number
  ): MarketRow['risk'] {
    if (liquidityUsd === null) {
      return null
    }

    if (liquidityUsd > 1_000_000 && volume24h > 100_000) {
      return 'Low'
    }

    if (liquidityUsd > 100_000 && volume24h > 10_000) {
      return 'Medium'
    }

    return 'High'
  }

  /**
   * Get DexScreener chain name from chain ID
   */
  private getChainNameForChainId(chainId: number): string {
    const entry = Object.entries(CHAIN_ID_MAP).find(([, id]) => id === chainId)
    if (!entry) {
      return 'ethereum'
    }

    return DEXSCREENER_CHAIN_MAP[entry[0]] || entry[0]
  }
}

// Singleton instance
export const marketDataSource = new MarketDataSource()

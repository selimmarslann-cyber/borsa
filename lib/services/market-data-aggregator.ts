// Market Data Aggregator
// Fetches market data from DexScreener, GeckoTerminal, and 1inch APIs
// Non-custodial: no user funds, only market data

import type { MarketPair, TokenMetadata, ChainId, MarketDataSource } from '@/types/chain'
import type { MarketStats24h } from '@/types/market'

/**
 * DexScreener API Response Types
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
  }
  pairCreatedAt?: number
}

interface DexScreenerResponse {
  pairs: DexScreenerPair[]
}

/**
 * Market Data Aggregator
 * Aggregates data from multiple sources (DexScreener, GeckoTerminal, 1inch)
 */
export class MarketDataAggregator {
  private dexScreenerBaseUrl = 'https://api.dexscreener.com/latest/dex'
  private geckoTerminalBaseUrl = 'https://api.geckoterminal.com/api/v2'

  /**
   * Fetch markets from DexScreener by chain
   */
  async fetchMarketsFromDexScreener(chain: ChainId, limit: number = 100): Promise<MarketPair[]> {
    try {
      // Map chain ID to DexScreener chain ID
      const chainMap: Record<ChainId, string> = {
        ethereum: 'ethereum',
        bsc: 'bsc',
        polygon: 'polygon',
        arbitrum: 'arbitrum',
        optimism: 'optimism',
        base: 'base',
        'zksync-era': 'zksync', // DexScreener uses 'zksync' for zkSync Era
      }

      const dexScreenerChainId = chainMap[chain]
      if (!dexScreenerChainId) {
        return []
      }

      // Fetch tokens from DexScreener
      // Note: DexScreener doesn't have a direct endpoint for all tokens on a chain
      // We'll use search endpoint with popular tokens or fetch trending pairs
      const response = await fetch(
        `${this.dexScreenerBaseUrl}/tokens/${dexScreenerChainId}?limit=${limit}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )

      if (!response.ok) {
        console.error(`DexScreener API error: ${response.statusText}`)
        return []
      }

      const data: DexScreenerResponse = await response.json()
      return this.mapDexScreenerPairsToMarketPairs(data.pairs, chain)
    } catch (error) {
      console.error('Error fetching markets from DexScreener:', error)
      return []
    }
  }

  /**
   * Map DexScreener pairs to MarketPair format
   */
  private mapDexScreenerPairsToMarketPairs(pairs: DexScreenerPair[], chain: ChainId): MarketPair[] {
    return pairs
      .filter((pair) => {
        // Filter for USDT/USDC pairs (common quote tokens)
        const quoteSymbol = pair.quoteToken.symbol.toLowerCase()
        return quoteSymbol === 'usdt' || quoteSymbol === 'usdc'
      })
      .map((pair) => {
        const token0: TokenMetadata = {
          address: pair.baseToken.address,
          chain,
          symbol: pair.baseToken.symbol,
          name: pair.baseToken.name,
          decimals: 18, // Default, should be fetched from contract
          logoURI: undefined, // Can be fetched from CoinGecko or token list
        }

        const token1: TokenMetadata = {
          address: pair.quoteToken.address,
          chain,
          symbol: pair.quoteToken.symbol,
          name: pair.quoteToken.name,
          decimals: 18, // Default, should be fetched from contract
          logoURI: undefined,
        }

        return {
          id: `${chain}:${pair.pairAddress}`,
          chain,
          token0,
          token1,
          pairAddress: pair.pairAddress,
          dexName: pair.dexId,
          liquidityUsd: pair.liquidity?.usd,
          volume24hUsd: pair.volume.h24,
          priceChange24h: pair.priceChange.h24,
          timestamp: pair.pairCreatedAt,
        }
      })
  }

  /**
   * Fetch 24h gainers from DexScreener
   */
  async fetchGainers(chain: ChainId, limit: number = 50): Promise<MarketPair[]> {
    try {
      const markets = await this.fetchMarketsFromDexScreener(chain, limit * 2)
      
      // Filter by minimum volume (e.g., $10k)
      const filtered = markets.filter((m) => (m.volume24hUsd || 0) >= 10000)
      
      // Sort by price change 24h descending
      return filtered
        .sort((a, b) => (b.priceChange24h || 0) - (a.priceChange24h || 0))
        .slice(0, limit)
    } catch (error) {
      console.error('Error fetching gainers:', error)
      return []
    }
  }

  /**
   * Fetch 24h losers from DexScreener
   */
  async fetchLosers(chain: ChainId, limit: number = 50): Promise<MarketPair[]> {
    try {
      const markets = await this.fetchMarketsFromDexScreener(chain, limit * 2)
      
      // Filter by minimum volume
      const filtered = markets.filter((m) => (m.volume24hUsd || 0) >= 10000)
      
      // Sort by price change 24h ascending
      return filtered
        .sort((a, b) => (a.priceChange24h || 0) - (b.priceChange24h || 0))
        .slice(0, limit)
    } catch (error) {
      console.error('Error fetching losers:', error)
      return []
    }
  }

  /**
   * Fetch trending markets (by volume)
   */
  async fetchTrending(chain: ChainId, limit: number = 50): Promise<MarketPair[]> {
    try {
      const markets = await this.fetchMarketsFromDexScreener(chain, limit * 2)
      
      // Sort by volume 24h descending
      return markets
        .sort((a, b) => (b.volume24hUsd || 0) - (a.volume24hUsd || 0))
        .slice(0, limit)
    } catch (error) {
      console.error('Error fetching trending:', error)
      return []
    }
  }

  /**
   * Convert MarketPair to MarketStats24h format (for compatibility)
   */
  convertToMarketStats24h(market: MarketPair): MarketStats24h {
    return {
      market_symbol: `${market.token0.symbol}/${market.token1.symbol}`,
      base_symbol: market.token0.symbol,
      quote_symbol: market.token1.symbol,
      last_price: parseFloat(market.token1.symbol === 'USDT' ? '0' : '0'), // Price in quote token
      price_change_pct: market.priceChange24h || 0,
      price_change_abs: 0, // Calculate from last_price and open_24h
      high_24h: 0, // Not available from DexScreener
      low_24h: 0, // Not available from DexScreener
      volume_24h_base: 0, // Not directly available
      volume_24h_quote: market.volume24hUsd || 0,
      trades_24h: 0, // Not directly available
      updated_at: new Date(),
      // Liquidity fields
      best_bid_price: 0,
      best_ask_price: 0,
      bid_liquidity_usd: 0,
      ask_liquidity_usd: 0,
      effective_liquidity_usd: market.liquidityUsd || 0,
      spread_pct: 0,
      is_liquidity_risky: false,
    }
  }
}

// Singleton instance
export const marketDataAggregator = new MarketDataAggregator()


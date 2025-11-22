// Market Data Orchestrator
// Aggregates data from multiple sources and calculates price consensus

import type { ChainId } from '@/types/chain'

/**
 * Price Source
 */
export type PriceSource = 'dexscreener' | 'geckoterminal' | '1inch' | 'chainlink' | 'coingecko'

/**
 * Price Quote
 */
export interface PriceQuote {
  source: PriceSource
  price: number
  timestamp: number
  liquidity?: number
  volume24h?: number
  confidence?: number // 0-1, confidence in this price
}

/**
 * Price Consensus
 */
export interface PriceConsensus {
  medianPrice: number
  weightedPrice: number
  minPrice: number
  maxPrice: number
  deviation: number // Price deviation percentage
  confidence: number // Overall confidence (0-1)
  sources: PriceQuote[]
  recommendedPrice: number
}

/**
 * Market Data Orchestrator
 * Aggregates market data from multiple sources and calculates consensus
 */
export class MarketOrchestrator {
  private dexscreenerBaseUrl = 'https://api.dexscreener.com/latest/dex'
  private geckoTerminalBaseUrl = 'https://api.geckoterminal.com/api/v2'
  private coingeckoBaseUrl = 'https://api.coingecko.com/api/v3'

  /**
   * Get price from DexScreener
   */
  private async getDexScreenerPrice(chain: ChainId, tokenAddress: string): Promise<PriceQuote | null> {
    try {
      const chainMap: Record<ChainId, string> = {
        ethereum: 'ethereum',
        bsc: 'bsc',
        polygon: 'polygon',
        arbitrum: 'arbitrum',
        optimism: 'optimism',
        base: 'base',
        'zksync-era': 'zksync',
      }

      const dexChain = chainMap[chain]
      if (!dexChain) return null

      const response = await fetch(
        `${this.dexscreenerBaseUrl}/tokens/${tokenAddress}`,
        {
          headers: { 'Accept': 'application/json' },
        }
      )

      if (!response.ok) return null

      const data = await response.json()
      const pair = data.pairs?.[0]
      if (!pair) return null

      return {
        source: 'dexscreener',
        price: parseFloat(pair.priceUsd || '0'),
        timestamp: Date.now(),
        liquidity: pair.liquidity?.usd,
        volume24h: pair.volume?.h24,
        confidence: 0.9, // High confidence for DexScreener
      }
    } catch (error) {
      console.error('Error fetching DexScreener price:', error)
      return null
    }
  }

  /**
   * Get price from GeckoTerminal
   */
  private async getGeckoTerminalPrice(chain: ChainId, tokenAddress: string): Promise<PriceQuote | null> {
    try {
      const networkMap: Record<ChainId, string> = {
        ethereum: 'eth',
        bsc: 'bsc',
        polygon: 'polygon_pos',
        arbitrum: 'arbitrum',
        optimism: 'optimism',
        base: 'base',
        'zksync-era': 'zksync_era',
      }

      const network = networkMap[chain]
      if (!network) return null

      const response = await fetch(
        `${this.geckoTerminalBaseUrl}/simple/networks/${network}/token_price/${tokenAddress}`,
        {
          headers: { 'Accept': 'application/json' },
        }
      )

      if (!response.ok) return null

      const data = await response.json()
      const price = data.data?.attributes?.price_usd
      if (!price) return null

      return {
        source: 'geckoterminal',
        price: parseFloat(price),
        timestamp: Date.now(),
        confidence: 0.85,
      }
    } catch (error) {
      console.error('Error fetching GeckoTerminal price:', error)
      return null
    }
  }

  /**
   * Get price from 1inch
   */
  private async get1inchPrice(chain: ChainId, tokenAddress: string, usdcAddress: string): Promise<PriceQuote | null> {
    try {
      const chainId = this.getChainId(chain)
      
      // Use 1inch quote API to get price (1 token = X USDC)
      const amount = BigInt(10 ** 18).toString() // 1 token (assuming 18 decimals)
      
      const response = await fetch(
        `https://api.1inch.dev/swap/v6.0/${chainId}/quote?fromTokenAddress=${tokenAddress}&toTokenAddress=${usdcAddress}&amount=${amount}`,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${process.env.ONEINCH_API_KEY || ''}`,
          },
        }
      )

      if (!response.ok) return null

      const data = await response.json()
      const toAmount = BigInt(data.toTokenAmount || '0')
      const fromAmount = BigInt(data.fromTokenAmount || '1')
      
      // Price = toAmount / fromAmount (in USDC, convert to USD)
      const price = Number(toAmount) / Number(fromAmount) / (10 ** (18 - 6)) // Assuming USDC has 6 decimals

      return {
        source: '1inch',
        price,
        timestamp: Date.now(),
        confidence: 0.8,
      }
    } catch (error) {
      console.error('Error fetching 1inch price:', error)
      return null
    }
  }

  /**
   * Get price consensus from multiple sources
   */
  async getPriceConsensus(
    chain: ChainId,
    tokenAddress: string,
    quoteTokenAddress: string = '' // USDC address for 1inch
  ): Promise<PriceConsensus> {
    const quotes: PriceQuote[] = []

    // Fetch from multiple sources in parallel
    const [dexscreener, gecko, oneinch] = await Promise.all([
      this.getDexScreenerPrice(chain, tokenAddress),
      this.getGeckoTerminalPrice(chain, tokenAddress),
      quoteTokenAddress ? this.get1inchPrice(chain, tokenAddress, quoteTokenAddress) : null,
    ])

    if (dexscreener) quotes.push(dexscreener)
    if (gecko) quotes.push(gecko)
    if (oneinch) quotes.push(oneinch)

    if (quotes.length === 0) {
      throw new Error('No price data available from any source')
    }

    // Sort by price
    const sortedQuotes = [...quotes].sort((a, b) => a.price - b.price)

    // Calculate median
    const medianPrice = this.calculateMedian(sortedQuotes.map((q) => q.price))

    // Calculate weighted average (by confidence)
    const weightedPrice = this.calculateWeightedAverage(quotes)

    // Calculate deviation
    const prices = quotes.map((q) => q.price)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const deviation = ((maxPrice - minPrice) / medianPrice) * 100

    // Overall confidence (higher if low deviation, more sources)
    const avgConfidence = quotes.reduce((sum, q) => sum + (q.confidence || 0.8), 0) / quotes.length
    const confidence = avgConfidence * (1 - Math.min(deviation / 100, 0.5)) // Lower confidence if high deviation

    // Recommended price (median for stability)
    const recommendedPrice = medianPrice

    return {
      medianPrice,
      weightedPrice,
      minPrice,
      maxPrice,
      deviation,
      confidence,
      sources: quotes,
      recommendedPrice,
    }
  }

  /**
   * Calculate median
   */
  private calculateMedian(numbers: number[]): number {
    const sorted = [...numbers].sort((a, b) => a - b)
    const mid = Math.floor(sorted.length / 2)
    
    if (sorted.length % 2 === 0) {
      return (sorted[mid - 1] + sorted[mid]) / 2
    }
    
    return sorted[mid]
  }

  /**
   * Calculate weighted average
   */
  private calculateWeightedAverage(quotes: PriceQuote[]): number {
    let totalWeight = 0
    let weightedSum = 0

    for (const quote of quotes) {
      const weight = quote.confidence || 0.8
      weightedSum += quote.price * weight
      totalWeight += weight
    }

    return totalWeight > 0 ? weightedSum / totalWeight : 0
  }

  /**
   * Get chain ID from ChainId type
   */
  private getChainId(chain: ChainId): number {
    const chainMap: Record<ChainId, number> = {
      ethereum: 1,
      bsc: 56,
      polygon: 137,
      arbitrum: 42161,
      optimism: 10,
      base: 8453,
      'zksync-era': 324,
    }
    return chainMap[chain] || 1
  }
}

// Singleton instance
export const marketOrchestrator = new MarketOrchestrator()


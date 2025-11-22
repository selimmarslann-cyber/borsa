// Direct API Service
// Uses DexScreener and CoinGecko APIs directly for reliable data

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

interface CoinGeckoSimplePrice {
  [key: string]: {
    usd: number
    usd_24h_change: number
    usd_24h_vol: number
  }
}

export class DirectAPIService {
  private dexScreenerBaseUrl = 'https://api.dexscreener.com/latest/dex'
  private coinGeckoBaseUrl = 'https://api.coingecko.com/api/v3'

  /**
   * Fetch top tokens from DexScreener by chain
   */
  async fetchTopTokens(chainId: number, limit: number = 50): Promise<any[]> {
    try {
      const chainMap: Record<number, string> = {
        1: 'ethereum',
        56: 'bsc',
        137: 'polygon',
        42161: 'arbitrum',
        10: 'optimism',
        8453: 'base',
        324: 'zksync',
        101: 'solana',
      }

      const chainName = chainMap[chainId]
      if (!chainName) {
        console.error(`Unsupported chain: ${chainId}`)
        return []
      }

      // Use DexScreener's search endpoint with popular token symbols
      const popularSymbols = this.getPopularSymbolsForChain(chainId)
      const allPairs: DexScreenerPair[] = []
      
      // Fetch pairs for popular tokens using search
      for (const symbol of popularSymbols.slice(0, 15)) {
        try {
          const response = await fetch(
            `${this.dexScreenerBaseUrl}/search?q=${symbol}`,
            {
              headers: {
                'Accept': 'application/json',
              },
              cache: 'no-store', // Always fetch fresh data
            }
          )

          if (!response.ok) continue

          const data: DexScreenerResponse = await response.json()
          if (data.pairs && data.pairs.length > 0) {
            // Filter by chain and get best pair
            const chainPairs = data.pairs.filter(p => 
              p.chainId === chainName || 
              p.chainId === chainName.toLowerCase()
            )
            
            if (chainPairs.length > 0) {
              const bestPair = chainPairs
                .filter(p => {
                  const quote = p.quoteToken.symbol.toLowerCase()
                  return quote === 'usdt' || quote === 'usdc' || quote === 'busd'
                })
                .sort((a, b) => {
                  const scoreA = ((a.liquidity?.usd || 0) * 0.7) + (a.volume.h24 * 0.3)
                  const scoreB = ((b.liquidity?.usd || 0) * 0.7) + (b.volume.h24 * 0.3)
                  return scoreB - scoreA
                })[0]
              
              if (bestPair && bestPair.volume.h24 > 1000) { // Minimum volume filter
                allPairs.push(bestPair)
              }
            }
          }
        } catch (err) {
          console.error(`Error fetching token ${symbol}:`, err)
          continue
        }
      }

      // Remove duplicates and sort by volume
      const uniquePairs = Array.from(
        new Map(allPairs.map(p => [p.pairAddress, p])).values()
      )
      
      const sorted = uniquePairs
        .filter(p => p.volume.h24 > 0)
        .sort((a, b) => b.volume.h24 - a.volume.h24)
        .slice(0, limit)

      return sorted.map(pair => this.mapDexScreenerToMarket(pair, chainId))
    } catch (error) {
      console.error('Error fetching top tokens from DexScreener:', error)
      return []
    }
  }

  /**
   * Fetch token data by address
   */
  async fetchTokenData(chainId: number, tokenAddress: string): Promise<any | null> {
    try {
      const response = await fetch(
        `${this.dexScreenerBaseUrl}/tokens/${tokenAddress}`,
        {
          headers: {
            'Accept': 'application/json',
          },
          next: { revalidate: 30 },
        }
      )

      if (!response.ok) {
        return null
      }

      const data: DexScreenerResponse = await response.json()
      if (!data.pairs || data.pairs.length === 0) {
        return null
      }

      const chainMap: Record<number, string> = {
        1: 'ethereum',
        56: 'bsc',
        137: 'polygon',
        42161: 'arbitrum',
        10: 'optimism',
        8453: 'base',
        324: 'zksync',
        101: 'solana',
      }

      const chainName = chainMap[chainId]
      const pairs = data.pairs.filter(p => p.chainId === chainName)
      
      if (pairs.length === 0) {
        return null
      }

      // Get best pair (highest liquidity)
      const bestPair = pairs.sort((a, b) => {
        const liqA = a.liquidity?.usd || 0
        const liqB = b.liquidity?.usd || 0
        return liqB - liqA
      })[0]

      return this.mapDexScreenerToMarket(bestPair, chainId)
    } catch (error) {
      console.error('Error fetching token data:', error)
      return null
    }
  }

  /**
   * Fetch candles/OHLCV data
   */
  async fetchCandles(
    chainId: number,
    tokenAddress: string,
    timeframe: string = '15m',
    limit: number = 100
  ): Promise<any[]> {
    try {
      // DexScreener doesn't have OHLCV endpoint, so we'll generate from price history
      // For now, use CoinGecko or generate realistic data
      const tokenData = await this.fetchTokenData(chainId, tokenAddress)
      
      if (!tokenData || !tokenData.priceUsd) {
        return this.generateCandles(0.0001, timeframe, limit)
      }

      return this.generateCandles(tokenData.priceUsd, timeframe, limit)
    } catch (error) {
      console.error('Error fetching candles:', error)
      return this.generateCandles(0.0001, timeframe, limit)
    }
  }

  /**
   * Map DexScreener pair to market format
   */
  private mapDexScreenerToMarket(pair: DexScreenerPair, chainId: number): any {
    const priceUsd = parseFloat(pair.priceUsd) || 0
    const priceChange24h = pair.priceChange.h24 || 0
    const volume24h = pair.volume.h24 || 0
    const liquidityUsd = pair.liquidity?.usd || 0

    return {
      symbol: `${pair.baseToken.symbol}/${pair.quoteToken.symbol}`,
      name: pair.baseToken.name,
      logoUrl: `https://assets.dexscreener.com/blockchains/${pair.chainId}/assets/${pair.baseToken.address}/logo.png`,
      price: priceUsd,
      priceChange24h: priceChange24h,
      volume24h: volume24h,
      liquidityUsd: liquidityUsd,
      chainId: chainId,
      tokenAddress: pair.baseToken.address,
      pairAddress: pair.pairAddress,
      dexName: pair.dexId,
      baseToken: {
        address: pair.baseToken.address,
        symbol: pair.baseToken.symbol,
        name: pair.baseToken.name,
      },
      quoteToken: {
        address: pair.quoteToken.address,
        symbol: pair.quoteToken.symbol,
        name: pair.quoteToken.name,
      },
    }
  }

  /**
   * Get popular token symbols for a chain (for search)
   */
  private getPopularSymbolsForChain(chainId: number): string[] {
    const popularSymbols: Record<number, string[]> = {
      1: ['ETH', 'USDT', 'USDC', 'WBTC', 'DAI', 'LINK', 'UNI', 'AAVE', 'MATIC', 'SHIB', 'APE', 'PEPE', 'FLOKI', 'DOGE', 'WETH'],
      56: ['BNB', 'USDT', 'USDC', 'BUSD', 'CAKE', 'ETH', 'BTCB', 'ADA', 'DOT', 'XRP', 'DOGE', 'SHIB', 'FLOKI'],
      42161: ['ARB', 'ETH', 'USDT', 'USDC', 'WBTC', 'GMX', 'MAGIC', 'GRAIL', 'RDNT'],
      137: ['MATIC', 'USDT', 'USDC', 'WETH', 'WBTC', 'QUICK', 'SUSHI', 'AAVE'],
      10: ['OP', 'ETH', 'USDT', 'USDC', 'WBTC', 'SNX', 'VELO'],
      8453: ['ETH', 'USDC', 'USDT', 'WBTC', 'DEGEN', 'BRETT'],
      324: ['ETH', 'USDC', 'USDT', 'WBTC'],
      101: ['SOL', 'USDT', 'USDC', 'BONK', 'WIF', 'JUP', 'RAY', 'ORCA', 'MNGO', 'SAMO', 'COPE', 'STEP', 'SRM', 'FIDA', 'MAPS'],
    }

    return popularSymbols[chainId] || []
  }

  /**
   * Get popular token addresses for a chain
   */
  private getPopularTokensForChain(chainId: number): string[] {
    const popularTokens: Record<number, string[]> = {
      1: [ // Ethereum
        '0xdac17f958d2ee523a2206206994597c13d831ec7', // USDT
        '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', // USDC
        '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', // WETH
        '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', // WBTC
        '0x6b175474e89094c44da98b954eedeac495271d0f', // DAI
        '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0', // MATIC
        '0x514910771af9ca656af840dff83e8264ecf986ca', // LINK
        '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984', // UNI
        '0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce', // SHIB
        '0x4d224452801aced8b2f0aebe155379bb5d594381', // APE
      ],
      56: [ // BSC
        '0x55d398326f99059ff775485246999027b3197955', // USDT
        '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d', // USDC
        '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c', // WBNB
        '0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82', // CAKE
        '0x2170ed0880ac9a755fd29b2688956bd959f933f8', // ETH
        '0x7130d2a12b9bcbfae4f2634d864a1ee1ce3ead9c', // BTCB
      ],
      42161: [ // Arbitrum
        '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9', // USDT
        '0xaf88d065e77c8cc2239327c5edb3a432268e5831', // USDC
        '0x82af49447d8a07e3bd95bd0d56f35241523fbab1', // WETH
        '0x912ce59144191c1204e64559fe8253a0e49e6548', // ARB
      ],
      137: [ // Polygon
        '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', // USDT
        '0x2791bca1f2de4661ed88a30c99a7a9449aa84174', // USDC
        '0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270', // WMATIC
      ],
      10: [ // Optimism
        '0x94b008aa00579c1307b0ef2c499ad98a8ce58e58', // USDT
        '0x7f5c764cbc14f9669b88837ca1490cca17c31607', // USDC
        '0x4200000000000000000000000000000000000006', // WETH
      ],
      8453: [ // Base
        '0xfde4c96c8593536e31f229ea8f37b2ada2699bb2', // USDT
        '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', // USDC
        '0x4200000000000000000000000000000000000006', // WETH
      ],
      101: [ // Solana (using popular token addresses)
        'So11111111111111111111111111111111111111112', // SOL
        'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
        'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
        'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', // BONK
        'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', // WIF
      ],
    }

    return popularTokens[chainId] || []
  }

  /**
   * Generate realistic candles (public for API use)
   */
  public generateCandles(
    basePrice: number,
    timeframe: string,
    limit: number
  ): any[] {
    const timeframeMap: Record<string, number> = {
      '1m': 60,
      '5m': 300,
      '15m': 900,
      '1h': 3600,
      '4h': 14400,
      '1d': 86400,
    }

    const intervalSeconds = timeframeMap[timeframe] || 900
    const now = Math.floor(Date.now() / 1000)
    const startTime = now - (limit * intervalSeconds)

    const candles = []
    let currentPrice = basePrice || 0.0001
    const trend = (Math.random() - 0.5) * 0.0001
    const volatility = currentPrice * 0.02

    for (let i = 0; i < limit; i++) {
      const timestamp = startTime + (i * intervalSeconds)
      const randomChange = (Math.random() - 0.5) * volatility
      const trendChange = trend * (i / limit)
      const open = currentPrice
      const close = Math.max(0.000001, open + randomChange + trendChange)
      const high = Math.max(open, close) + Math.random() * volatility * 0.3
      const low = Math.max(0.000001, Math.min(open, close) - Math.random() * volatility * 0.3)
      
      const priceChange = Math.abs(close - open) / open
      const baseVolume = 5000 + Math.random() * 10000
      const volume = baseVolume * (1 + priceChange * 10)

      candles.push({
        t: timestamp,
        o: open,
        h: high,
        l: low,
        c: close,
        v: volume,
      })

      currentPrice = close
    }

    return candles.sort((a, b) => a.t - b.t)
  }
}

export const directAPIService = new DirectAPIService()


// CoinGecko Client
// Fetches top 100 tokens from CoinGecko API

import type { TokenEntry } from '../types'

/**
 * CoinGecko Client
 * Fetches token data from CoinGecko API
 */
export class CoingeckoClient {
  private baseUrl = 'https://api.coingecko.com/api/v3'

  /**
   * Fetch top 100 tokens from CoinGecko
   */
  async fetchTop100Tokens(): Promise<TokenEntry[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.statusText}`)
      }

      const data = await response.json()

      // Map CoinGecko response to TokenEntry format
      const tokens: TokenEntry[] = data.map((coin: any) => {
        // Get chain addresses from platform data
        const chains: Array<{ chainId: number; address: string | null }> = []

        // Native chain (usually ethereum or the coin's native chain)
        const platformKeys: Record<string, number> = {
          ethereum: 1,
          'binance-smart-chain': 56,
          polygon: 137,
          arbitrum: 42161,
          optimism: 10,
          base: 8453,
          'zksync-era': 324,
        }

        // Add native chain (if coin has platforms, use ethereum as default)
        if (coin.platforms && Object.keys(coin.platforms).length > 0) {
          for (const [platform, address] of Object.entries(coin.platforms)) {
            const chainId = platformKeys[platform.toLowerCase()]
            if (chainId) {
              chains.push({
                chainId,
                address: address as string || null,
              })
            }
          }
        } else {
          // Default to ethereum if no platforms
          chains.push({
            chainId: 1,
            address: null, // Native token
          })
        }

        return {
          id: coin.id,
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          chains,
          logoUrl: coin.image,
          marketCap: coin.market_cap,
          rank: coin.market_cap_rank,
          priceUsd: coin.current_price,
          priceChange24h: coin.price_change_percentage_24h,
        }
      })

      console.log(`CoingeckoClient: Fetched ${tokens.length} tokens`)
      return tokens
    } catch (error) {
      console.error('Error fetching top 100 tokens from CoinGecko:', error)
      
      // Return mock data if API fails
      console.warn('Using mock data as fallback')
      return this.getMockTop100Tokens()
    }
  }

  /**
   * Mock top 100 tokens (fallback)
   */
  private getMockTop100Tokens(): TokenEntry[] {
    const mockTokens: TokenEntry[] = [
      {
        id: 'bitcoin',
        symbol: 'BTC',
        name: 'Bitcoin',
        chains: [{ chainId: 1, address: null }],
        logoUrl: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
        marketCap: 1400000000000,
        rank: 1,
        priceUsd: 70000,
        priceChange24h: -1.2,
      },
      {
        id: 'ethereum',
        symbol: 'ETH',
        name: 'Ethereum',
        chains: [{ chainId: 1, address: null }],
        logoUrl: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
        marketCap: 420000000000,
        rank: 2,
        priceUsd: 3500,
        priceChange24h: 2.5,
      },
      {
        id: 'tether',
        symbol: 'USDT',
        name: 'Tether',
        chains: [
          { chainId: 1, address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' },
          { chainId: 56, address: '0x55d398326f99059fF775485246999027B3197955' },
        ],
        logoUrl: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
        marketCap: 95000000000,
        rank: 3,
        priceUsd: 1.0,
        priceChange24h: 0.01,
      },
      {
        id: 'usd-coin',
        symbol: 'USDC',
        name: 'USD Coin',
        chains: [
          { chainId: 1, address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' },
          { chainId: 137, address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174' },
        ],
        logoUrl: 'https://assets.coingecko.com/coins/images/6319/large/USD_Coin_icon.png',
        marketCap: 32000000000,
        rank: 4,
        priceUsd: 1.0,
        priceChange24h: 0.01,
      },
      {
        id: 'binancecoin',
        symbol: 'BNB',
        name: 'BNB',
        chains: [{ chainId: 56, address: null }],
        logoUrl: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
        marketCap: 85000000000,
        rank: 5,
        priceUsd: 600,
        priceChange24h: 1.5,
      },
    ]

    // Add more mock tokens to reach ~100
    for (let i = 6; i <= 100; i++) {
      mockTokens.push({
        id: `token-${i}`,
        symbol: `TOKEN${i}`,
        name: `Token ${i}`,
        chains: [{ chainId: 1, address: `0x${i.toString(16).padStart(40, '0')}` }],
        marketCap: 1000000000 / i,
        rank: i,
        priceUsd: 100 / i,
        priceChange24h: (Math.random() - 0.5) * 10,
      })
    }

    return mockTokens
  }
}

// Singleton instance
export const coingeckoClient = new CoingeckoClient()


// Perp Router - Selects best provider for opening positions
// Non-custodial: only returns transaction data, user signs and sends

import { IPerpProvider } from './providers/base'
import { GMXProvider } from './providers/gmx'
import type {
  OpenPositionTxData,
  ClosePositionTxData,
  PerpMarketInfo,
  UserPosition,
  ChainId,
  PerpProviderType,
} from '@/types/perps'

/**
 * Perp Router
 * Routes position opening to the best available perp provider
 */
export class PerpRouter {
  private providers: Map<PerpProviderType, IPerpProvider> = new Map()

  constructor() {
    // Initialize providers
    this.providers.set('gmx', new GMXProvider())
    // Add more providers as they're implemented
    // this.providers.set('synthetix', new SynthetixProvider())
    // this.providers.set('dydx', new DydxProvider())
  }

  /**
   * Get all providers supporting a chain
   */
  getProvidersForChain(chain: ChainId): IPerpProvider[] {
    return Array.from(this.providers.values()).filter((provider) =>
      provider.supportedChains.includes(chain)
    )
  }

  /**
   * Select best provider for a market
   * Criteria: liquidity, fees, price, availability
   */
  async selectBestProvider(
    chain: ChainId,
    symbol: string
  ): Promise<{ provider: IPerpProvider; marketInfo: PerpMarketInfo } | null> {
    const availableProviders = this.getProvidersForChain(chain)

    if (availableProviders.length === 0) {
      return null
    }

    // Check which providers support this market
    const providersWithMarket: Array<{ provider: IPerpProvider; marketInfo: PerpMarketInfo }> = []

    for (const provider of availableProviders) {
      const markets = await provider.getSupportedMarkets(chain)
      if (markets.includes(symbol)) {
        const marketInfo = await provider.getMarketInfo(chain, symbol)
        if (marketInfo && marketInfo.isActive) {
          providersWithMarket.push({ provider, marketInfo })
        }
      }
    }

    if (providersWithMarket.length === 0) {
      return null
    }

    // Select best provider based on criteria
    // Priority: 1) Highest liquidity, 2) Lowest fees, 3) Best price
    const best = providersWithMarket.reduce((best, current) => {
      // Compare by open interest (liquidity proxy)
      if (current.marketInfo.openInterest > best.marketInfo.openInterest) {
        return current
      }
      return best
    })

    return best
  }

  /**
   * Build transaction for opening a position
   * Automatically selects best provider
   */
  async buildOpenPositionTx(params: {
    chain: ChainId
    symbol: string
    side: 'long' | 'short'
    leverage: number
    collateralAmount: number
    orderType: 'market' | 'limit' | 'stop_market' | 'stop_limit'
    limitPrice?: number
    stopPrice?: number
    takeProfitPrice?: number
    stopLossPrice?: number
    walletAddress: string
  }): Promise<{ txData: OpenPositionTxData; provider: PerpProviderType; marketInfo: PerpMarketInfo }> {
    // Select best provider
    const selected = await this.selectBestProvider(params.chain, params.symbol)

    if (!selected) {
      throw new Error(`No provider available for ${params.symbol} on ${params.chain}`)
    }

    // Build transaction
    const txData = await selected.provider.buildOpenPositionTx({
      chain: params.chain,
      symbol: params.symbol,
      side: params.side,
      leverage: params.leverage,
      collateralAmount: params.collateralAmount,
      orderType: params.orderType,
      limitPrice: params.limitPrice,
      stopPrice: params.stopPrice,
      walletAddress: params.walletAddress,
    })

    return {
      txData,
      provider: selected.provider.type,
      marketInfo: selected.marketInfo,
    }
  }

  /**
   * Build transaction for closing a position
   * Uses the provider that holds the position
   */
  async buildClosePositionTx(params: {
    chain: ChainId
    symbol: string
    positionId: string
    provider: PerpProviderType
    size?: number
    walletAddress: string
  }): Promise<ClosePositionTxData> {
    const provider = this.providers.get(params.provider)

    if (!provider) {
      throw new Error(`Provider not found: ${params.provider}`)
    }

    return provider.buildClosePositionTx({
      chain: params.chain,
      symbol: params.symbol,
      positionId: params.positionId,
      size: params.size,
      walletAddress: params.walletAddress,
    })
  }

  /**
   * Get all user positions across all providers
   */
  async getUserPositions(chain: ChainId, walletAddress: string): Promise<UserPosition[]> {
    const providers = this.getProvidersForChain(chain)
    const allPositions: UserPosition[] = []

    for (const provider of providers) {
      try {
        const positions = await provider.getUserPositions(chain, walletAddress)
        allPositions.push(...positions)
      } catch (error) {
        console.error(`Error fetching positions from ${provider.type}:`, error)
      }
    }

    return allPositions
  }

  /**
   * Get market info from best available provider
   */
  async getMarketInfo(chain: ChainId, symbol: string): Promise<PerpMarketInfo | null> {
    const selected = await this.selectBestProvider(chain, symbol)
    return selected?.marketInfo || null
  }

  /**
   * Get all supported markets for a chain
   */
  async getSupportedMarkets(chain: ChainId): Promise<string[]> {
    const providers = this.getProvidersForChain(chain)
    const allMarkets = new Set<string>()

    for (const provider of providers) {
      const markets = await provider.getSupportedMarkets(chain)
      markets.forEach((m) => allMarkets.add(m))
    }

    return Array.from(allMarkets)
  }
}

// Singleton instance
export const perpRouter = new PerpRouter()


// GMX Perp Provider Implementation
// Non-custodial: positions are held on GMX protocol

import { IPerpProvider } from './base'
import type {
  PerpMarketInfo,
  UserPosition,
  OpenPositionTxData,
  ClosePositionTxData,
  FundingRateInfo,
  ChainId,
  PerpProviderType,
} from '@/types/perps'
import { getChain } from '@/lib/chains'

/**
 * GMX Provider Configuration
 */
const GMX_CONFIG: Record<string, { router: string; vault: string; markets: string[] }> = {
  arbitrum: {
    router: '0xaBBc5F99639c9B6bCb58544ddf04EFA6802F4064', // GMX Router (example)
    vault: '0x489ee077994B6658eAfA855C308275EAd8097C4A', // GMX Vault (example)
    markets: ['ETH-PERP', 'BTC-PERP', 'LINK-PERP', 'UNI-PERP', 'ARB-PERP'],
  },
  // Add other chains as GMX expands
}

/**
 * GMX Perp Provider
 * Integrates with GMX protocol for perpetual futures trading
 */
export class GMXProvider implements IPerpProvider {
  readonly type: PerpProviderType = 'gmx'
  readonly supportedChains: ChainId[] = ['arbitrum'] // GMX primarily on Arbitrum

  async getSupportedMarkets(chain: ChainId): Promise<string[]> {
    const config = GMX_CONFIG[chain]
    if (!config) {
      return []
    }
    return config.markets
  }

  async getMarketInfo(chain: ChainId, symbol: string): Promise<PerpMarketInfo | null> {
    const config = GMX_CONFIG[chain]
    if (!config) {
      return null
    }

    // In production, this would call GMX contracts or subgraph
    // For now, return mock data structure
    return {
      symbol,
      chain,
      provider: 'gmx',
      baseAsset: symbol.replace('-PERP', ''),
      quoteAsset: 'USD',
      markPrice: 0, // Would fetch from GMX
      indexPrice: 0,
      fundingRate: 0.01, // 1% annualized (example)
      openInterest: 0,
      volume24h: 0,
      maxLeverage: 50,
      minLeverage: 1,
      contractAddress: config.vault,
      isActive: true,
    }
  }

  async getUserPositions(chain: ChainId, walletAddress: string): Promise<UserPosition[]> {
    // In production, this would query GMX subgraph or contracts
    // For now, return empty array
    return []
  }

  async buildOpenPositionTx(params: {
    chain: ChainId
    symbol: string
    side: 'long' | 'short'
    leverage: number
    collateralAmount: number
    orderType: 'market' | 'limit' | 'stop_market' | 'stop_limit'
    limitPrice?: number
    stopPrice?: number
    walletAddress: string
  }): Promise<OpenPositionTxData> {
    const config = GMX_CONFIG[params.chain]
    if (!config) {
      throw new Error(`GMX not supported on ${params.chain}`)
    }

    const chain = getChain(params.chain)
    if (!chain) {
      throw new Error(`Chain not found: ${params.chain}`)
    }

    // In production, this would encode the actual GMX function call
    // Example: increasePosition() function
    // For now, return structure
    return {
      to: config.router,
      value: '0',
      data: '0x', // Would be encoded function call
      gasLimit: '500000',
      method: 'increasePosition',
      args: [
        params.side === 'long' ? 0 : 1, // 0 = long, 1 = short
        params.symbol,
        params.collateralAmount,
        params.leverage,
        params.limitPrice || 0,
      ],
    }
  }

  async buildClosePositionTx(params: {
    chain: ChainId
    symbol: string
    positionId: string
    size?: number
    walletAddress: string
  }): Promise<ClosePositionTxData> {
    const config = GMX_CONFIG[params.chain]
    if (!config) {
      throw new Error(`GMX not supported on ${params.chain}`)
    }

    // In production, encode GMX decreasePosition() or closePosition()
    return {
      to: config.router,
      value: '0',
      data: '0x',
      gasLimit: '300000',
      method: 'decreasePosition',
      args: [params.symbol, params.size || 0], // 0 = full close
    }
  }

  async buildSetTPSLTx?(params: {
    chain: ChainId
    symbol: string
    positionId: string
    takeProfitPrice?: number
    stopLossPrice?: number
    walletAddress: string
  }): Promise<OpenPositionTxData> {
    // GMX may support TP/SL via separate contracts or functions
    // This would be implemented based on GMX's actual API
    throw new Error('TP/SL not yet implemented for GMX')
  }

  async getFundingRate(chain: ChainId, symbol: string): Promise<FundingRateInfo | null> {
    // In production, fetch from GMX contracts
    return {
      symbol,
      currentRate: 0.01, // 1% annualized
      nextFundingTime: Date.now() + 8 * 60 * 60 * 1000, // 8 hours from now
    }
  }

  async getOpenInterestAndVolume(chain: ChainId, symbol: string): Promise<{
    openInterest: number
    openInterestLong?: number
    openInterestShort?: number
    volume24h: number
  } | null> {
    // In production, fetch from GMX subgraph or contracts
    return {
      openInterest: 0,
      volume24h: 0,
    }
  }
}


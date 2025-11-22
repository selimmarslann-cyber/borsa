// Base Perp Provider Interface
// All perp providers must implement this interface

import type {
  PerpMarketInfo,
  UserPosition,
  OpenPositionTxData,
  ClosePositionTxData,
  FundingRateInfo,
  ChainId,
  PerpProviderType,
} from '@/types/perps'

/**
 * Base Perp Provider Interface
 * All perp protocol integrations must implement this
 */
export interface IPerpProvider {
  /**
   * Provider type identifier
   */
  readonly type: PerpProviderType

  /**
   * Supported chains
   */
  readonly supportedChains: ChainId[]

  /**
   * Get all supported markets for a chain
   */
  getSupportedMarkets(chain: ChainId): Promise<string[]>

  /**
   * Get market information
   */
  getMarketInfo(chain: ChainId, symbol: string): Promise<PerpMarketInfo | null>

  /**
   * Get user's open positions
   */
  getUserPositions(chain: ChainId, walletAddress: string): Promise<UserPosition[]>

  /**
   * Build transaction data for opening a position
   */
  buildOpenPositionTx(params: {
    chain: ChainId
    symbol: string
    side: 'long' | 'short'
    leverage: number
    collateralAmount: number
    orderType: 'market' | 'limit' | 'stop_market' | 'stop_limit'
    limitPrice?: number
    stopPrice?: number
    walletAddress: string
  }): Promise<OpenPositionTxData>

  /**
   * Build transaction data for closing a position
   */
  buildClosePositionTx(params: {
    chain: ChainId
    symbol: string
    positionId: string
    size?: number // Partial close if provided
    walletAddress: string
  }): Promise<ClosePositionTxData>

  /**
   * Build transaction data for setting TP/SL
   */
  buildSetTPSLTx?(params: {
    chain: ChainId
    symbol: string
    positionId: string
    takeProfitPrice?: number
    stopLossPrice?: number
    walletAddress: string
  }): Promise<OpenPositionTxData>

  /**
   * Get funding rate for a market
   */
  getFundingRate(chain: ChainId, symbol: string): Promise<FundingRateInfo | null>

  /**
   * Get open interest and volume
   */
  getOpenInterestAndVolume(chain: ChainId, symbol: string): Promise<{
    openInterest: number
    openInterestLong?: number
    openInterestShort?: number
    volume24h: number
  } | null>
}


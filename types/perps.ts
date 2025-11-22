// Non-Custodial Perpetuals/Futures Types
// All positions are held on external perp protocols (GMX, dYdX, etc.)

import type { ChainId } from './chain'

/**
 * Perp Provider Type
 */
export type PerpProviderType = 'gmx' | 'synthetix' | 'dydx' | 'vela' | 'perennial'

/**
 * Position Side
 */
export type PositionSide = 'long' | 'short'

/**
 * Margin Type
 */
export type MarginType = 'isolated' | 'cross'

/**
 * Order Type for Perps
 */
export type PerpOrderType = 'market' | 'limit' | 'stop_market' | 'stop_limit'

/**
 * Position Status
 */
export type PositionStatus = 'open' | 'closed' | 'liquidated'

/**
 * Market Info from Perp Provider
 */
export interface PerpMarketInfo {
  symbol: string // e.g., "ETH-PERP"
  chain: ChainId
  provider: PerpProviderType
  baseAsset: string // e.g., "ETH"
  quoteAsset: string // e.g., "USD"
  markPrice: number
  indexPrice: number
  fundingRate: number // Annualized funding rate
  fundingRateNext?: number // Next funding rate
  fundingTime?: number // Next funding time (timestamp)
  openInterest: number // Total open interest
  openInterestLong?: number
  openInterestShort?: number
  volume24h: number
  maxLeverage: number
  minLeverage: number
  contractAddress?: string // Perp contract address
  isActive: boolean
}

/**
 * User Position (from Perp Provider)
 */
export interface UserPosition {
  id: string // Position ID (provider-specific)
  symbol: string
  chain: ChainId
  provider: PerpProviderType
  side: PositionSide
  size: number // Position size (in base asset)
  entryPrice: number
  markPrice: number
  liquidationPrice: number
  leverage: number
  collateral: number // Collateral amount
  unrealizedPnL: number
  realizedPnL?: number
  fundingPnL?: number // Cumulative funding PnL
  marginType: MarginType
  status: PositionStatus
  openedAt: number // Timestamp
  updatedAt: number // Timestamp
  takeProfitPrice?: number
  stopLossPrice?: number
}

/**
 * Transaction Data for Opening Position
 */
export interface OpenPositionTxData {
  to: string // Contract address
  value: string // ETH value (if needed)
  data: string // Encoded function call
  gasLimit?: string
  gasPrice?: string
  method: string // Function name
  args: any[] // Function arguments
}

/**
 * Transaction Data for Closing Position
 */
export interface ClosePositionTxData {
  to: string
  value: string
  data: string
  gasLimit?: string
  gasPrice?: string
  method: string
  args: any[]
}

/**
 * Open Position Parameters
 */
export interface OpenPositionParams {
  symbol: string
  chain: ChainId
  side: PositionSide
  leverage: number
  collateralAmount: number // Collateral in quote asset (e.g., USDC)
  orderType: PerpOrderType
  limitPrice?: number // For limit orders
  stopPrice?: number // For stop orders
  takeProfitPrice?: number
  stopLossPrice?: number
  walletAddress: string
}

/**
 * Close Position Parameters
 */
export interface ClosePositionParams {
  positionId: string
  symbol: string
  chain: ChainId
  provider: PerpProviderType
  size?: number // Partial close (if not provided, full close)
  walletAddress: string
}

/**
 * Set TP/SL Parameters
 */
export interface SetTPSLParams {
  positionId: string
  symbol: string
  chain: ChainId
  provider: PerpProviderType
  takeProfitPrice?: number
  stopLossPrice?: number
  walletAddress: string
}

/**
 * Funding Rate Info
 */
export interface FundingRateInfo {
  symbol: string
  currentRate: number // Annualized
  nextRate?: number
  nextFundingTime?: number
  lastFundingTime?: number
  longFundingRate?: number // Rate paid by longs
  shortFundingRate?: number // Rate paid by shorts
}


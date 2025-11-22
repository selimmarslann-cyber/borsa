// Conditional Order Types (Stop-Market, Stop-Limit, OCO, Trailing Stop)
// Conditional orders that trigger when price conditions are met

export type StopOrderStatus = 'active' | 'triggered' | 'canceled'

/**
 * Conditional Order Type
 * - stop_market: Stop-Market order (triggers → market order)
 * - stop_limit: Stop-Limit order (triggers → limit order)
 * - oco: One Cancels Other (two legs: profit + stop)
 * - trailing_stop: Trailing Stop (follows price with offset)
 */
export type ConditionalOrderType = 'stop_market' | 'stop_limit' | 'oco' | 'trailing_stop'

export interface StopOrder {
  id: string // Unique conditional order ID
  user_id: string // Reference to User.id
  market_id?: string // Reference to Market.id (optional)
  market_symbol: string // Market symbol (e.g., "NOP/USDT")
  side: 'buy' | 'sell' // Order side
  trigger_price: number // Price at which to trigger
  order_type: ConditionalOrderType // Order type: 'stop_market' | 'stop_limit' | 'oco' | 'trailing_stop'
  limit_price?: number // Limit price (for stop_limit and OCO profit leg)
  quantity: number // Order quantity (base asset)
  status: StopOrderStatus // Conditional order status
  parent_order_id?: string // Parent order ID (for OCO legs, links the two legs)
  trailing_offset_pct?: number // Trailing offset percentage (for trailing_stop)
  last_reference_price?: number // Last reference price (for trailing_stop follow logic)
  created_at: Date // Creation timestamp
  updated_at: Date // Last update timestamp
  triggered_at?: Date // Trigger timestamp (if triggered)
  
  // CamelCase aliases for API responses
  userId?: string
  marketId?: string
  marketSymbol?: string
  triggerPrice?: number
  orderType?: ConditionalOrderType
  limitPrice?: number
  parentOrderId?: string
  trailingOffsetPct?: number
  lastReferencePrice?: number
  createdAt?: Date
  updatedAt?: Date
  triggeredAt?: Date
}

export interface StopOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  triggerPrice: number
  quantity: number
  orderType?: ConditionalOrderType // Default: 'stop_market'
  limitPrice?: number // Required for 'stop_limit' and 'oco' profit leg
}

/**
 * Stop-Limit Order Input
 */
export interface StopLimitOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  triggerPrice: number
  limitPrice: number // Limit price after trigger
  quantity: number
}

/**
 * OCO Order Input (One Cancels Other)
 * Two legs: profit (take-profit) + stop (stop-loss)
 */
export interface OCOOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  quantity: number
  profitTriggerPrice: number // Take-profit trigger price
  profitLimitPrice: number // Take-profit limit price
  stopTriggerPrice: number // Stop-loss trigger price
  stopLimitPrice?: number // Stop-loss limit price (optional, defaults to market)
}

/**
 * Trailing Stop Order Input
 */
export interface TrailingStopOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  quantity: number
  trailingOffsetPct: number // Percentage offset (e.g., 2% = 0.02)
  triggerPrice?: number // Initial trigger price (optional)
}


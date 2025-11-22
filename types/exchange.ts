// Core Exchange Data Models
// Production-ready data structures for market and trade entities

import type { MarketMetadata, Trade, MarketStatus } from './market'

/**
 * Market Entity
 * Represents a trading pair on the exchange
 */
export interface Market extends MarketMetadata {
  id: string // Unique identifier (UUID recommended)
  symbol: string // Trading pair symbol (e.g., "NOP/USDT")
  baseSymbol: string // Base asset symbol (e.g., "NOP")
  quoteSymbol: string // Quote asset symbol (e.g., "USDT")
  status: MarketStatus // Current market status
  name: string // Display name
  logo?: string // Logo URL (optional)
  created_at?: Date // Creation timestamp
  updated_at?: Date // Last update timestamp
}

/**
 * Trade Entity
 * Represents an executed trade on the exchange
 */
export interface TradeEntity {
  id: string // Unique identifier (UUID recommended)
  marketId: string // Reference to Market.id
  marketSymbol: string // Market symbol (denormalized for query performance)
  price: number // Execution price (in quote currency)
  quantity: number // Trade quantity (in base currency)
  side: 'buy' | 'sell' // Trade side
  executedAt: Date // Execution timestamp
  timestamp: Date // Alias for executedAt (backward compatibility)
}

/**
 * Order Status
 * State machine: open → partially_filled → filled
 *                  → canceled
 */
export type OrderStatus = 'open' | 'partially_filled' | 'filled' | 'canceled'

/**
 * Order Type
 * - limit: Limit order
 * - market: Market order
 * - stop_limit: Stop-Limit order (created from conditional order)
 * - oco_leg: OCO leg order (part of One Cancels Other)
 */
export type OrderType = 'limit' | 'market' | 'stop_limit' | 'oco_leg'

/**
 * Time in Force
 * - GTC: Good Till Canceled (default)
 * - IOC: Immediate Or Cancel
 * - FOK: Fill Or Kill
 */
export type TimeInForce = 'GTC' | 'IOC' | 'FOK'

/**
 * Order Side
 */
export type OrderSide = 'buy' | 'sell'

/**
 * Order Entity
 * Represents a spot order on the exchange
 * Exchange never creates its own orders - only matches user orders
 */
export interface Order {
  id: string // Unique order ID (UUID recommended)
  market_id: string // Reference to Market.id
  market_symbol: string // Market symbol (denormalized for query performance)
  user_id: string // Reference to User.id
  type: OrderType // Order type: 'limit' | 'market' | 'stop_limit' | 'oco_leg'
  side: OrderSide // Order side: 'buy' | 'sell'
  price?: number // Limit price (required for limit/stop_limit orders, null for market)
  quantity: number // Original order quantity (base asset)
  filled_quantity: number // Already filled quantity (default: 0)
  status: OrderStatus // Order status
  time_in_force?: TimeInForce // Time in force (default: 'GTC')
  parent_order_id?: string // Parent order ID (for OCO legs and stop-limit orders)
  is_post_only?: boolean // Post-only flag (maker order only, future use)
  created_at: Date // Order creation timestamp
  updated_at: Date // Last update timestamp
  executed_at?: Date // Execution timestamp (if filled)
  
  // CamelCase aliases for API responses
  marketId?: string
  marketSymbol?: string
  userId?: string
  filledQuantity?: number
  timeInForce?: TimeInForce
  parentOrderId?: string
  isPostOnly?: boolean
  createdAt?: Date
  updatedAt?: Date
  executedAt?: Date
}

/**
 * Order Input (for order placement)
 */
export interface OrderInput {
  marketSymbol: string
  side: OrderSide
  type: OrderType
  price?: number // Required for limit/stop_limit orders
  quantity: number
  timeInForce?: TimeInForce // Optional, default: 'GTC'
  isPostOnly?: boolean // Optional, default: false
}

/**
 * Trade Execution Result
 * Represents a single trade execution between two orders
 */
export interface TradeExecution {
  id: string // Unique trade ID
  market_id: string
  market_symbol: string
  price: number // Execution price
  quantity: number // Trade quantity (base asset)
  side: OrderSide // Taker side (buy or sell)
  maker_order_id: string // Maker order ID
  taker_order_id: string // Taker order ID
  executed_at: Date // Execution timestamp
}

/**
 * Orderbook Entity (Future use)
 * Represents the orderbook for a market
 */
export interface Orderbook {
  marketId: string // Reference to Market.id
  bids: OrderbookEntry[] // Buy orders (sorted by price descending)
  asks: OrderbookEntry[] // Sell orders (sorted by price ascending)
  updatedAt: Date // Last update timestamp
}

export interface OrderbookEntry {
  price: number // Price level
  quantity: number // Total quantity at this price
  total?: number // Cumulative total (for depth visualization)
}

/**
 * Helper types for API responses
 */
export type MarketListResponse = Market[]
export type TradeListResponse = TradeEntity[]
export type OrderListResponse = Order[]

/**
 * Market query filters
 */
export interface MarketFilters {
  status?: MarketStatus // Filter by status
  baseSymbol?: string // Filter by base asset
  quoteSymbol?: string // Filter by quote asset
  search?: string // Search by symbol or name
}

/**
 * Trade query filters
 */
export interface TradeFilters {
  marketId?: string // Filter by market
  marketSymbol?: string // Filter by market symbol
  side?: 'buy' | 'sell' // Filter by side
  since?: Date // Filter trades after this date
  until?: Date // Filter trades before this date
  limit?: number // Maximum number of results
  offset?: number // Pagination offset
}


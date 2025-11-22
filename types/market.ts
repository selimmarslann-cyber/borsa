// Market statistics types for 24h data
// Production-ready model with both snake_case (DB) and camelCase (API) support

export interface MarketStats24h {
  id: string // Unique stats ID
  market_id?: string // Reference to Market.id (optional for backward compatibility)
  market_symbol: string // e.g., "NOP/USDT" (denormalized for performance)
  base_symbol: string
  quote_symbol: string
  
  // Price data
  last_price: number // Last trade price
  open_24h: number // Opening price 24h ago (first trade in last 24h)
  price_change_abs: number // Absolute price change (last_price - open_24h)
  price_change_pct: number // Percentage price change ((last_price - open_24h) / open_24h * 100)
  high_24h: number // Highest price in last 24h
  low_24h: number // Lowest price in last 24h
  
  // Volume data
  volume_24h_base: number // Total base asset volume in last 24h
  volume_24h_quote: number // Total quote asset volume in last 24h (e.g., USDT)
  
  // Trade count
  trades_24h: number // Number of trades in last 24h
  
  // Liquidity & Spread data (for gainers/losers filtering)
  best_bid_price?: number      // Best bid price from orderbook
  best_ask_price?: number      // Best ask price from orderbook
  bid_liquidity_usd?: number   // Bid liquidity in USD (%2 below last price)
  ask_liquidity_usd?: number   // Ask liquidity in USD (%2 above last price)
  effective_liquidity_usd?: number  // Effective liquidity = min(bidLiquidityUsd, askLiquidityUsd)
  spread_pct?: number          // Spread percentage = ((bestAskPrice - bestBidPrice) / lastPrice) * 100
  is_liquidity_risky?: boolean // Flag: true if liquidity dropped significantly
  
  // Timestamps
  updated_at: Date // Last update timestamp
  
  // CamelCase aliases for API responses (production-ready field names)
  marketId?: string
  marketSymbol?: string
  baseSymbol?: string
  quoteSymbol?: string
  lastPrice?: number
  open24h?: number
  priceChangeAbs?: number
  priceChangePct?: number
  high24h?: number
  low24h?: number
  volume24hBase?: number
  volume24hQuote?: number
  trades24h?: number
  bestBidPrice?: number
  bestAskPrice?: number
  bidLiquidityUsd?: number
  askLiquidityUsd?: number
  effectiveLiquidityUsd?: number
  spreadPct?: number
  isLiquidityRisky?: boolean
  updatedAt?: Date
}

// Market status enum
export type MarketStatus = 'active' | 'disabled' | 'maintenance'

// Market metadata - core exchange model
export interface MarketMetadata {
  id: string // Unique market ID
  symbol: string // e.g., "NOP/USDT"
  base_symbol: string // e.g., "NOP"
  quote_symbol: string // e.g., "USDT"
  name: string // Display name
  logo?: string // Logo URL
  status: MarketStatus // Market status (active/disabled/maintenance)
  active: boolean // Deprecated: use status === 'active' instead (kept for backward compatibility)
  created_at?: Date // Creation timestamp
  updated_at?: Date // Last update timestamp
}

export interface MarketWithStats extends MarketMetadata {
  stats?: MarketStats24h
}

// Trade type - core exchange model
export interface Trade {
  id: string // Unique trade ID
  market_id: string // Market ID (reference to Market.id)
  market_symbol: string // Market symbol (e.g., "NOP/USDT") - kept for backward compatibility
  price: number // Execution price
  quantity: number // Trade quantity (base asset)
  side: 'buy' | 'sell' // Trade side
  timestamp: Date // Execution timestamp
  executed_at: Date // Alias for timestamp (production-ready field name)
}

// Kline/OHLC type
export interface Kline {
  t: number // timestamp (milliseconds)
  o: number // open
  h: number // high
  l: number // low
  c: number // close
  volume_base: number
  volume_quote: number
}

// Orderbook types
export interface OrderbookEntry {
  price: number
  amount: number
  total?: number
}

export interface Orderbook {
  bids: OrderbookEntry[]
  asks: OrderbookEntry[]
  bestBidPrice?: number      // Best bid price (highest buy order)
  bestAskPrice?: number      // Best ask price (lowest sell order)
  bidLiquidityUsd?: number   // Bid liquidity in USD (%2 below last price)
  askLiquidityUsd?: number   // Ask liquidity in USD (%2 above last price)
}

// Order types
export type OrderType = 'limit' | 'market'
export type OrderSide = 'buy' | 'sell'

export interface OrderFormData {
  type: OrderType
  side: OrderSide
  price?: number
  amount: number
}


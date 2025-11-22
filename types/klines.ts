// Kline (OHLC) Types
// Canonical types for candlestick/OHLC data used across the application

/**
 * Canonical Kline type
 * Matches Binance/Bybit API format for consistency
 */
export type Kline = {
  openTime: number      // Opening time in milliseconds (epoch)
  closeTime: number     // Closing time in milliseconds (epoch)
  open: number          // Open price
  high: number          // High price
  low: number           // Low price
  close: number         // Close price
  volume: number        // Volume (base asset)
}

/**
 * Supported kline intervals
 */
export type KlineInterval = '1m' | '5m' | '15m' | '1h' | '4h' | '1d'

/**
 * Kline API request parameters
 */
export interface KlineRequest {
  symbol: string        // Trading pair symbol (e.g., "BTCUSDT" or "BTC/USDT")
  interval: KlineInterval
  limit?: number        // Number of candles to return (default: 200)
  startTime?: number    // Optional start time in milliseconds
  endTime?: number      // Optional end time in milliseconds
}

/**
 * Kline API response
 */
export interface KlineResponse {
  marketId: string     // Market ID (e.g., "ethereum:0x123...:USDT")
  interval: KlineInterval
  klines: Kline[]
  stale?: boolean       // true if served from cache after provider failure
  cached?: boolean      // true if response was served from cache
  timestamp?: number    // Unix timestamp of response
}

/**
 * Internal cache entry for klines
 */
export interface KlineCacheEntry {
  data: Kline[]
  timestamp: number     // Unix timestamp when cached
  ttlMs: number         // Time to live in milliseconds
}


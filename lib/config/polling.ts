// Polling Configuration
// Centralized polling intervals for trading interface
// Easy to tune for production vs development

/**
 * Polling intervals for trading interface components
 * All intervals in milliseconds
 */
export const POLLING_INTERVALS = {
  // Klines (candles) - 30 seconds (matches cache TTL, CoinGecko is fast)
  klines: 30_000,

  // Orderbook - 2-3 seconds for real-time feel
  orderbook: 2_500,

  // Recent trades - 3-5 seconds
  trades: 4_000,

  // Market stats - 5 seconds
  marketStats: 5_000,

  // Markets list - 30 seconds (matches cache TTL)
  markets: 30_000,
} as const

/**
 * React Query staleTime configuration
 * How long data is considered fresh before refetching
 */
export const STALE_TIMES = {
  klines: 30_000, // 30 seconds - CoinGecko data is fresh
  orderbook: 2_000,
  trades: 3_000,
  marketStats: 4_000,
  markets: 10_000, // 10 seconds for markets list
} as const


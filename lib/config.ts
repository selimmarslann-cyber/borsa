// Configuration for market filtering thresholds
// Used for gainers/losers filtering based on liquidity and spread

export const MARKET_FILTER_CONFIG = {
  // Volume threshold (minimum 24h volume in USDT)
  MIN_VOLUME_24H_USD: Number(process.env.MIN_VOLUME_24H_USD) || 10000,

  // Liquidity threshold (minimum effective liquidity in USDT)
  MIN_EFFECTIVE_LIQUIDITY_USD: Number(process.env.MIN_EFFECTIVE_LIQUIDITY_USD) || 5000,

  // Spread threshold (maximum spread percentage)
  MAX_SPREAD_PCT: Number(process.env.MAX_SPREAD_PCT) || 3.0,

  // Liquidity risk threshold (previous liquidity must be above this)
  LIQUIDITY_RISK_THRESHOLD: Number(process.env.LIQUIDITY_RISK_THRESHOLD) || 5000,

  // Liquidity drop threshold (current liquidity below this is risky)
  LIQUIDITY_RISK_LOW: Number(process.env.LIQUIDITY_RISK_LOW) || 1000,

  // Liquidity depth percentage (e.g., %2 = 0.02)
  LIQUIDITY_DEPTH_PCT: Number(process.env.LIQUIDITY_DEPTH_PCT) || 0.02, // 2% below/above last price
} as const


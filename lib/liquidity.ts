// Liquidity calculation utilities for orderbook analysis
// Used to filter out low-liquidity markets from gainers/losers lists

import type { Orderbook, OrderbookEntry } from '@/types/market'
import { MARKET_FILTER_CONFIG } from './config'

/**
 * Calculate bid liquidity (USD value of buy orders within depth % of last price)
 * @param orderbook - Orderbook with bids
 * @param lastPrice - Current last trade price
 * @param depthPct - Depth percentage (default: 2% = 0.02)
 * @returns Total bid liquidity in USD within depth range
 */
export function calculateBidLiquidity(
  orderbook: Orderbook,
  lastPrice: number,
  depthPct: number = MARKET_FILTER_CONFIG.LIQUIDITY_DEPTH_PCT
): number {
  if (!orderbook.bids || orderbook.bids.length === 0 || lastPrice <= 0) {
    return 0
  }

  const minBidPrice = lastPrice * (1 - depthPct) // 2% below last price
  let totalLiquidity = 0

  for (const bid of orderbook.bids) {
    // Only count bids within depth range
    if (bid.price >= minBidPrice) {
      totalLiquidity += bid.price * bid.amount
    } else {
      // Bids are sorted descending, so we can break early
      break
    }
  }

  return totalLiquidity
}

/**
 * Calculate ask liquidity (USD value of sell orders within depth % of last price)
 * @param orderbook - Orderbook with asks
 * @param lastPrice - Current last trade price
 * @param depthPct - Depth percentage (default: 2% = 0.02)
 * @returns Total ask liquidity in USD within depth range
 */
export function calculateAskLiquidity(
  orderbook: Orderbook,
  lastPrice: number,
  depthPct: number = MARKET_FILTER_CONFIG.LIQUIDITY_DEPTH_PCT
): number {
  if (!orderbook.asks || orderbook.asks.length === 0 || lastPrice <= 0) {
    return 0
  }

  const maxAskPrice = lastPrice * (1 + depthPct) // 2% above last price
  let totalLiquidity = 0

  for (const ask of orderbook.asks) {
    // Only count asks within depth range
    if (ask.price <= maxAskPrice) {
      totalLiquidity += ask.price * ask.amount
    } else {
      // Asks are sorted ascending, so we can break early
      break
    }
  }

  return totalLiquidity
}

/**
 * Calculate effective liquidity (minimum of bid and ask liquidity)
 * This represents the actual tradable liquidity on both sides
 * @param bidLiquidity - Bid liquidity in USD
 * @param askLiquidity - Ask liquidity in USD
 * @returns Effective liquidity (min of bid and ask)
 */
export function calculateEffectiveLiquidity(
  bidLiquidity: number,
  askLiquidity: number
): number {
  return Math.min(bidLiquidity, askLiquidity)
}

/**
 * Calculate spread percentage
 * @param bestBidPrice - Best bid price
 * @param bestAskPrice - Best ask price
 * @param lastPrice - Current last trade price
 * @returns Spread as percentage
 */
export function calculateSpreadPct(
  bestBidPrice: number,
  bestAskPrice: number,
  lastPrice: number
): number {
  if (!bestBidPrice || !bestAskPrice || lastPrice <= 0) {
    return Infinity // Infinite spread if missing data
  }

  const spread = bestAskPrice - bestBidPrice
  return (spread / lastPrice) * 100
}

/**
 * Get best bid and ask prices from orderbook
 * @param orderbook - Orderbook with bids and asks
 * @returns { bestBidPrice, bestAskPrice }
 */
export function getBestPrices(orderbook: Orderbook): {
  bestBidPrice: number | undefined
  bestAskPrice: number | undefined
} {
  const bestBidPrice = orderbook.bids && orderbook.bids.length > 0
    ? orderbook.bids[0].price // Highest bid (first in sorted descending)
    : undefined

  const bestAskPrice = orderbook.asks && orderbook.asks.length > 0
    ? orderbook.asks[0].price // Lowest ask (first in sorted ascending)
    : undefined

  return { bestBidPrice, bestAskPrice }
}

/**
 * Check if market has risky liquidity (significant drop from previous)
 * @param currentEffectiveLiquidity - Current effective liquidity
 * @param previousEffectiveLiquidity - Previous effective liquidity (optional)
 * @returns true if liquidity is risky
 */
export function isLiquidityRisky(
  currentEffectiveLiquidity: number,
  previousEffectiveLiquidity?: number
): boolean {
  if (currentEffectiveLiquidity < MARKET_FILTER_CONFIG.LIQUIDITY_RISK_LOW) {
    return true // Low absolute liquidity
  }

  if (previousEffectiveLiquidity && previousEffectiveLiquidity > 0) {
    // Check if liquidity dropped significantly (e.g., from 5000 to 1000)
    if (
      previousEffectiveLiquidity >= MARKET_FILTER_CONFIG.LIQUIDITY_RISK_THRESHOLD &&
      currentEffectiveLiquidity < MARKET_FILTER_CONFIG.LIQUIDITY_RISK_LOW
    ) {
      return true // Significant drop detected
    }
  }

  return false
}


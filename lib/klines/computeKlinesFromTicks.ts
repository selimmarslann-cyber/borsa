// Compute Klines from Ticks
// Builds OHLC candles from price ticks when external providers don't have data

import type { Kline, KlineInterval } from '@/types/klines'
import type { Tick } from './tickStore'

/**
 * Get interval duration in milliseconds
 */
function getIntervalMs(interval: KlineInterval): number {
  const intervalMap: Record<KlineInterval, number> = {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
  }
  return intervalMap[interval] || 60 * 1000
}

/**
 * Compute OHLC klines from price ticks
 * 
 * @param ticks - Array of price ticks (should be sorted by timestamp)
 * @param interval - Time interval for candles
 * @param limit - Maximum number of candles to return
 * @returns Array of Kline candles
 */
export function computeKlinesFromTicks(
  ticks: Tick[],
  interval: KlineInterval,
  limit: number = 200
): Kline[] {
  if (ticks.length === 0) {
    return []
  }

  const intervalMs = getIntervalMs(interval)
  const now = Date.now()
  const startTime = now - (limit * intervalMs) // Go back enough to cover limit

  // Filter ticks within time range
  const relevantTicks = ticks
    .filter((tick) => tick.timestamp >= startTime && tick.timestamp <= now)
    .sort((a, b) => a.timestamp - b.timestamp) // Ensure sorted

  if (relevantTicks.length === 0) {
    return []
  }

  // Group ticks by candle interval
  const candles = new Map<number, Kline>()

  for (const tick of relevantTicks) {
    // Round down to interval start
    const candleTime = Math.floor(tick.timestamp / intervalMs) * intervalMs

    let candle = candles.get(candleTime)

    if (!candle) {
      // First tick in this candle
      candle = {
        openTime: candleTime,
        closeTime: candleTime + intervalMs - 1,
        open: tick.price,
        high: tick.price,
        low: tick.price,
        close: tick.price,
        volume: 0, // Ticks don't have volume, set to 0
      }
      candles.set(candleTime, candle)
    } else {
      // Update existing candle
      candle.high = Math.max(candle.high, tick.price)
      candle.low = Math.min(candle.low, tick.price)
      candle.close = tick.price
      candle.closeTime = Math.max(candle.closeTime, tick.timestamp)
    }
  }

  // Convert map to sorted array
  const result = Array.from(candles.values()).sort(
    (a, b) => a.openTime - b.openTime
  )

  // Return only the last `limit` candles
  return result.slice(-limit)
}


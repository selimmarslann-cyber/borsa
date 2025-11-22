// OHLC (Kline) calculation from trades data

import type { Trade, Kline } from '@/types/market'

interface KlineInterval {
  minutes: number
  label: string
}

export const KLINE_INTERVALS: Record<string, KlineInterval> = {
  '1m': { minutes: 1, label: '1m' },
  '3m': { minutes: 3, label: '3m' },
  '5m': { minutes: 5, label: '5m' },
  '15m': { minutes: 15, label: '15m' },
  '30m': { minutes: 30, label: '30m' },
  '1h': { minutes: 60, label: '1h' },
  '2h': { minutes: 120, label: '2h' },
  '4h': { minutes: 240, label: '4h' },
  '6h': { minutes: 360, label: '6h' },
  '8h': { minutes: 480, label: '8h' },
  '12h': { minutes: 720, label: '12h' },
  '1d': { minutes: 1440, label: '1d' },
}

/**
 * Compute OHLC candles from trades data
 * @param trades - Array of trades (can be unsorted)
 * @param interval - Interval string (e.g., '1m', '1h', '1d')
 * @param startTime - Optional start time (default: 24h ago)
 * @param endTime - Optional end time (default: now)
 * @param initialPrice - Optional initial price for flat candles when no trades
 * @returns Array of Kline candles
 */
export function computeKlinesFromTrades(
  trades: Trade[],
  interval: string = '1m',
  startTime?: Date,
  endTime?: Date,
  initialPrice?: number
): Kline[] {

  const intervalConfig = KLINE_INTERVALS[interval]
  if (!intervalConfig) {
    throw new Error(`Invalid interval: ${interval}`)
  }

  const intervalMs = intervalConfig.minutes * 60 * 1000
  const now = endTime || new Date()
  const start = startTime || new Date(now.getTime() - 24 * 60 * 60 * 1000) // 24h ago

  // Group trades by candle timestamp
  const candles = new Map<number, Kline>()

  // Sort trades by timestamp
  const sortedTrades = [...trades].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  )

  for (const trade of sortedTrades) {
    // Use executed_at if available, otherwise fall back to timestamp
    const tradeTime = (trade.executed_at?.getTime() || trade.timestamp.getTime())

    // Skip trades outside time range
    if (tradeTime < start.getTime() || tradeTime > now.getTime()) {
      continue
    }

    // Round down to interval start
    const candleTime = Math.floor(tradeTime / intervalMs) * intervalMs

    let candle = candles.get(candleTime)

    if (!candle) {
      // First trade in this candle
      candle = {
        t: candleTime,
        o: trade.price,
        h: trade.price,
        l: trade.price,
        c: trade.price,
        volume_base: trade.quantity,
        volume_quote: trade.price * trade.quantity,
      }
      candles.set(candleTime, candle)
    } else {
      // Update existing candle
      candle.h = Math.max(candle.h, trade.price)
      candle.l = Math.min(candle.l, trade.price)
      candle.c = trade.price
      candle.volume_base += trade.quantity
      candle.volume_quote += trade.price * trade.quantity
    }
  }

  // Fill gaps with flat candles (if no trades exist)
  const result: Kline[] = []
  const firstTradeTime = sortedTrades[0] 
    ? (sortedTrades[0].executed_at?.getTime() || sortedTrades[0].timestamp.getTime())
    : start.getTime()
  const lastTradeTime = sortedTrades.length > 0
    ? (sortedTrades[sortedTrades.length - 1].executed_at?.getTime() || sortedTrades[sortedTrades.length - 1].timestamp.getTime())
    : now.getTime()

  for (
    let time = Math.floor(firstTradeTime / intervalMs) * intervalMs;
    time <= Math.floor(lastTradeTime / intervalMs) * intervalMs;
    time += intervalMs
  ) {
    const candle = candles.get(time)
    if (candle) {
      result.push(candle)
    } else {
      // Create flat candle from previous close or initial price
      const prevCandle = result[result.length - 1]
      const price = prevCandle?.c || initialPrice || 0
      
      if (price > 0) {
        result.push({
          t: time,
          o: price,
          h: price,
          l: price,
          c: price,
          volume_base: 0,
          volume_quote: 0,
        })
      }
    }
  }

  // If no candles were created and we have an initial price, create flat candles
  if (result.length === 0 && initialPrice && initialPrice > 0) {
    const intervalMs = intervalConfig.minutes * 60 * 1000
    const nowTime = now.getTime()
    const startTimeMs = start.getTime()
    
    for (let time = Math.floor(startTimeMs / intervalMs) * intervalMs; time <= nowTime; time += intervalMs) {
      result.push({
        t: time,
        o: initialPrice,
        h: initialPrice,
        l: initialPrice,
        c: initialPrice,
        volume_base: 0,
        volume_quote: 0,
      })
    }
  }

  return result.sort((a, b) => a.t - b.t)
}

/**
 * Calculate 24h stats from trades for a market
 */
export function calculate24hStats(
  marketSymbol: string,
  trades: Trade[]
): {
  last_price: number
  open_24h: number
  price_change_abs: number
  price_change_pct: number
  high_24h: number
  low_24h: number
  volume_24h_base: number
  volume_24h_quote: number
  trades_24h: number
} {
  const now = new Date()
  const since24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)

  const relevantTrades = trades
    .filter((t) => {
      const tradeTime = t.executed_at?.getTime() || t.timestamp.getTime()
      return t.market_symbol === marketSymbol && tradeTime >= since24h.getTime()
    })
    .sort((a, b) => {
      const timeA = a.executed_at?.getTime() || a.timestamp.getTime()
      const timeB = b.executed_at?.getTime() || b.timestamp.getTime()
      return timeA - timeB
    })

  if (relevantTrades.length === 0) {
    // No trades in last 24h - use previous stats or default
    return {
      last_price: 0,
      open_24h: 0,
      price_change_abs: 0,
      price_change_pct: 0,
      high_24h: 0,
      low_24h: 0,
      volume_24h_base: 0,
      volume_24h_quote: 0,
      trades_24h: 0,
    }
  }

  const open_24h = relevantTrades[0].price
  const last_price = relevantTrades[relevantTrades.length - 1].price
  const prices = relevantTrades.map((t) => t.price)
  const high_24h = Math.max(...prices)
  const low_24h = Math.min(...prices)

  const price_change_abs = last_price - open_24h
  const price_change_pct = open_24h > 0 ? (price_change_abs / open_24h) * 100 : 0

  const volume_24h_base = relevantTrades.reduce((sum, t) => sum + t.quantity, 0)
  const volume_24h_quote = relevantTrades.reduce(
    (sum, t) => sum + t.price * t.quantity,
    0
  )

  return {
    last_price,
    open_24h,
    price_change_abs,
    price_change_pct,
    high_24h,
    low_24h,
    volume_24h_base,
    volume_24h_quote,
    trades_24h: relevantTrades.length,
  }
}


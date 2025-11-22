// Technical Indicators Library
// Professional trading indicators for chart analysis

export interface IndicatorResult {
  time: number
  value: number
}

/**
 * Simple Moving Average (SMA)
 */
export function calculateSMA(prices: number[], period: number): number[] {
  if (prices.length < period) return []
  
  const sma: number[] = []
  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
    sma.push(sum / period)
  }
  return sma
}

/**
 * Exponential Moving Average (EMA)
 */
export function calculateEMA(prices: number[], period: number): number[] {
  if (prices.length < period) return []
  
  const ema: number[] = []
  const multiplier = 2 / (period + 1)
  
  // First EMA value is SMA
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += prices[i]
  }
  ema.push(sum / period)
  
  // Calculate EMA for remaining values
  for (let i = period; i < prices.length; i++) {
    const value = (prices[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1]
    ema.push(value)
  }
  
  return ema
}

/**
 * MACD (Moving Average Convergence Divergence)
 */
export interface MACDResult {
  macd: number[]
  signal: number[]
  histogram: number[]
}

export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult {
  const fastEMA = calculateEMA(prices, fastPeriod)
  const slowEMA = calculateEMA(prices, slowPeriod)
  
  // Align arrays (slow EMA is shorter)
  const offset = slowPeriod - fastPeriod
  const macdLine: number[] = []
  
  for (let i = 0; i < slowEMA.length; i++) {
    const fastIndex = i + offset
    if (fastIndex < fastEMA.length) {
      macdLine.push(fastEMA[fastIndex] - slowEMA[i])
    }
  }
  
  // Signal line is EMA of MACD line
  const signalLine = calculateEMA(macdLine, signalPeriod)
  const signalOffset = macdLine.length - signalLine.length
  
  // Histogram = MACD - Signal
  const histogram: number[] = []
  for (let i = 0; i < signalLine.length; i++) {
    const macdIndex = i + signalOffset
    if (macdIndex < macdLine.length) {
      histogram.push(macdLine[macdIndex] - signalLine[i])
    }
  }
  
  return {
    macd: macdLine,
    signal: signalLine,
    histogram,
  }
}

/**
 * RSI (Relative Strength Index)
 */
export function calculateRSI(prices: number[], period: number = 14): number[] {
  if (prices.length < period + 1) return []
  
  const rsi: number[] = []
  const gains: number[] = []
  const losses: number[] = []
  
  // Calculate initial average gain and loss
  let avgGain = 0
  let avgLoss = 0
  
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1]
    if (change > 0) {
      avgGain += change
    } else {
      avgLoss += Math.abs(change)
    }
  }
  
  avgGain /= period
  avgLoss /= period
  
  // Calculate RSI for first period
  if (avgLoss === 0) {
    rsi.push(100)
  } else {
    const rs = avgGain / avgLoss
    rsi.push(100 - (100 / (1 + rs)))
  }
  
  // Calculate RSI for remaining periods using Wilder's smoothing
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1]
    const gain = change > 0 ? change : 0
    const loss = change < 0 ? Math.abs(change) : 0
    
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    
    if (avgLoss === 0) {
      rsi.push(100)
    } else {
      const rs = avgGain / avgLoss
      rsi.push(100 - (100 / (1 + rs)))
    }
  }
  
  return rsi
}

/**
 * Bollinger Bands
 */
export interface BollingerBandsResult {
  upper: number[]
  middle: number[]
  lower: number[]
}

export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): BollingerBandsResult {
  if (prices.length < period) {
    return { upper: [], middle: [], lower: [] }
  }
  
  const sma = calculateSMA(prices, period)
  const upper: number[] = []
  const lower: number[] = []
  
  for (let i = 0; i < sma.length; i++) {
    const startIndex = i
    const endIndex = startIndex + period
    const slice = prices.slice(startIndex, endIndex)
    
    // Calculate standard deviation
    const mean = sma[i]
    const variance = slice.reduce((sum, price) => {
      return sum + Math.pow(price - mean, 2)
    }, 0) / period
    const standardDeviation = Math.sqrt(variance)
    
    upper.push(mean + (stdDev * standardDeviation))
    lower.push(mean - (stdDev * standardDeviation))
  }
  
  return {
    upper,
    middle: sma,
    lower,
  }
}

/**
 * Volume Weighted Average Price (VWAP)
 */
export function calculateVWAP(
  candles: Array<{ high: number; low: number; close: number; volume: number }>
): number[] {
  const vwap: number[] = []
  let cumulativeTPV = 0 // Typical Price * Volume
  let cumulativeVolume = 0
  
  for (const candle of candles) {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3
    const tpv = typicalPrice * candle.volume
    
    cumulativeTPV += tpv
    cumulativeVolume += candle.volume
    
    if (cumulativeVolume > 0) {
      vwap.push(cumulativeTPV / cumulativeVolume)
    } else {
      vwap.push(typicalPrice)
    }
  }
  
  return vwap
}

/**
 * ATR (Average True Range)
 */
export function calculateATR(
  candles: Array<{ high: number; low: number; close: number }>,
  period: number = 14
): number[] {
  if (candles.length < period + 1) return []
  
  const trueRanges: number[] = []
  
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close
    const high = candles[i].high
    const low = candles[i].low
    
    const tr1 = high - low
    const tr2 = Math.abs(high - prevClose)
    const tr3 = Math.abs(low - prevClose)
    
    trueRanges.push(Math.max(tr1, tr2, tr3))
  }
  
  // Calculate ATR as SMA of True Ranges
  const atr: number[] = []
  for (let i = period - 1; i < trueRanges.length; i++) {
    const sum = trueRanges.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
    atr.push(sum / period)
  }
  
  return atr
}

/**
 * Stochastic Oscillator
 */
export interface StochasticResult {
  k: number[] // %K line
  d: number[] // %D line (SMA of %K)
}

export function calculateStochastic(
  candles: Array<{ high: number; low: number; close: number }>,
  kPeriod: number = 14,
  dPeriod: number = 3
): StochasticResult {
  if (candles.length < kPeriod) {
    return { k: [], d: [] }
  }
  
  const k: number[] = []
  
  for (let i = kPeriod - 1; i < candles.length; i++) {
    const slice = candles.slice(i - kPeriod + 1, i + 1)
    const highestHigh = Math.max(...slice.map(c => c.high))
    const lowestLow = Math.min(...slice.map(c => c.low))
    const currentClose = candles[i].close
    
    if (highestHigh === lowestLow) {
      k.push(50) // Neutral when no range
    } else {
      const stochK = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100
      k.push(stochK)
    }
  }
  
  // %D is SMA of %K
  const d = calculateSMA(k, dPeriod)
  
  return { k, d }
}


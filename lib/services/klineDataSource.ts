// Kline Data Source Service
// Simplified: Uses CoinGecko for fast, reliable chart data
// Falls back to Binance/Bybit if CoinGecko doesn't have the symbol
// Never throws - always returns [] on error to ensure stable charts

import type { Kline, KlineInterval } from '@/types/klines'
import { coingeckoKlineSource } from './coingeckoKlineSource'
import { tickStore } from '@/lib/klines/tickStore'
import { computeKlinesFromTicks } from '@/lib/klines/computeKlinesFromTicks'

/**
 * Kline request with marketId
 */
export interface KlineRequest {
  marketId: string      // Market ID (e.g., "ethereum:0x123...:USDT")
  interval: KlineInterval
  limit?: number
  startTime?: number
  endTime?: number
}

/**
 * Logger utility for tagged messages
 */
const logger = {
  error: (tag: string, message: string, error?: unknown) => {
    console.error(`[${tag}] ${message}`, error || '')
  },
  warn: (tag: string, message: string) => {
    console.warn(`[${tag}] ${message}`)
  },
  info: (tag: string, message: string) => {
    console.log(`[${tag}] ${message}`)
  },
}

/**
 * Binance API response format
 */
interface BinanceKlineResponse {
  0: number  // Open time
  1: string  // Open price
  2: string  // High price
  3: string  // Low price
  4: string  // Close price
  5: string  // Volume
  6: number  // Close time
  7: string  // Quote asset volume
  8: number  // Number of trades
  9: string  // Taker buy base asset volume
  10: string // Taker buy quote asset volume
  11: string // Ignore
}

/**
 * Bybit API response format
 */
interface BybitKlineResponse {
  retCode: number
  retMsg: string
  result: {
    symbol: string
    category: string
  }
  list: Array<{
    0: string  // Start time
    1: string  // Open price
    2: string  // High price
    3: string  // Low price
    4: string  // Close price
    5: string  // Volume
    6: string  // Turnover
  }>
}

/**
 * Kline Data Source Service
 * Simplified: CoinGecko first (fast & reliable), then Binance/Bybit fallback, then tick-based
 */
export class KlineDataSource {
  private readonly binanceBaseUrl = 'https://api.binance.com/api/v3/klines'
  private readonly bybitBaseUrl = 'https://api.bybit.com/v5/market/kline'
  private readonly requestTimeout = 3_000 // 3 seconds

  /**
   * Fetch klines using 3-tier system:
   * 1. Try CoinGecko (fastest, most reliable, free)
   * 2. Fallback to Binance/Bybit for unsupported symbols
   * 3. Fallback to tick-based klines if all external providers fail
   * 
   * Returns empty array on error (never throws)
   */
  async fetchKlines({
    marketId,
    interval,
    limit = 200,
    startTime,
    endTime,
  }: KlineRequest): Promise<Kline[]> {
    try {
      // Extract symbol from marketId
      const symbol = this.extractSymbolFromMarketId(marketId)
      
      // Tier 1: Try CoinGecko first (fastest, most reliable)
      if (symbol) {
        const coingeckoKlines = await coingeckoKlineSource.fetchKlines(marketId, interval, limit)
        if (coingeckoKlines.length > 0) {
          logger.info('KlineDataSource', `CoinGecko OHLC for ${marketId}`)
          return coingeckoKlines
        }
      }

      // Tier 2: Fallback to Binance/Bybit for unsupported symbols
      if (symbol) {
        const normalizedSymbol = this.normalizeSymbol(symbol)
        
        // Try Binance
        const binanceKlines = await this.fetchFromBinance(
          normalizedSymbol,
          interval,
          limit,
          startTime,
          endTime
        )

        if (binanceKlines.length > 0) {
          logger.info('KlineDataSource', `Binance OHLC for ${marketId}`)
          return binanceKlines
        }

        // Try Bybit
        const bybitKlines = await this.fetchFromBybit(
          normalizedSymbol,
          interval,
          limit,
          startTime,
          endTime
        )

        if (bybitKlines.length > 0) {
          logger.info('KlineDataSource', `Bybit OHLC for ${marketId}`)
          return bybitKlines
        }
      }

      // Tier 3: Use tick-based klines as last resort
      logger.info('KlineDataSource', `Using tick-based klines for ${marketId}`)
      const ticks = tickStore.getTicks(marketId)
      
      if (ticks.length === 0) {
        logger.warn('KlineDataSource', `No ticks available for ${marketId}`)
        return []
      }

      const tickKlines = computeKlinesFromTicks(ticks, interval, limit)
      
      if (tickKlines.length > 0) {
        logger.info('KlineDataSource', `Generated ${tickKlines.length} klines from ticks for ${marketId}`)
      }

      return tickKlines
    } catch (error) {
      logger.error('KlineDataSource', 'Error fetching klines', error)
      return []
    }
  }

  /**
   * Extract symbol from marketId for external provider lookup
   * Handles formats like:
   * - "ethereum:0x123...:USDT" -> try to extract symbol, fallback to null (use ticks)
   * - "ethereum:BTC/USDT" -> "BTC/USDT"
   * - "bsc:BNB/USDT" -> "BNB/USDT"
   * - "all:BTC/USDT" -> "BTC/USDT"
   */
  private extractSymbolFromMarketId(marketId: string): string | null {
    // If marketId contains "/", it's likely already a symbol format
    if (marketId.includes('/')) {
      const parts = marketId.split(':')
      if (parts.length > 1) {
        // Everything after chain (e.g., "BTC/USDT" from "ethereum:BTC/USDT")
        return parts.slice(1).join(':')
      }
      return marketId
    }

    // For marketId like "ethereum:0x123...:USDT" (token address format),
    // we can't easily extract symbol without market registry lookup
    // Return null to use tick-based klines (which is fine for shitcoins)
    return null
  }

  /**
   * Fetch klines from Binance API
   */
  private async fetchFromBinance(
    symbol: string,
    interval: KlineInterval,
    limit: number,
    startTime?: number,
    endTime?: number
  ): Promise<Kline[]> {
    try {
      const params = new URLSearchParams({
        symbol,
        interval: this.mapInterval(interval),
        limit: limit.toString(),
      })

      if (startTime) {
        params.append('startTime', startTime.toString())
      }
      if (endTime) {
        params.append('endTime', endTime.toString())
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

      const response = await fetch(`${this.binanceBaseUrl}?${params}`, {
        headers: {
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        logger.warn('KlineDataSource', `Binance API error: ${response.status} ${response.statusText}`)
        return []
      }

      const data: BinanceKlineResponse[] = await response.json()

      if (!Array.isArray(data) || data.length === 0) {
        return []
      }

      // Normalize Binance response to Kline format
      return data.map((item) => ({
        openTime: item[0],
        closeTime: item[6],
        open: parseFloat(item[1]),
        high: parseFloat(item[2]),
        low: parseFloat(item[3]),
        close: parseFloat(item[4]),
        volume: parseFloat(item[5]),
      }))
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        logger.warn('KlineDataSource', 'Binance request timeout')
      } else {
        logger.error('KlineDataSource', 'Error fetching from Binance', error)
      }
      return []
    }
  }

  /**
   * Fetch klines from Bybit API (fallback)
   */
  private async fetchFromBybit(
    symbol: string,
    interval: KlineInterval,
    limit: number,
    startTime?: number,
    endTime?: number
  ): Promise<Kline[]> {
    try {
      const params = new URLSearchParams({
        category: 'spot',
        symbol,
        interval: this.mapInterval(interval),
        limit: limit.toString(),
      })

      if (startTime) {
        params.append('start', startTime.toString())
      }
      if (endTime) {
        params.append('end', endTime.toString())
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

      const response = await fetch(`${this.bybitBaseUrl}?${params}`, {
        headers: {
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        logger.warn('KlineDataSource', `Bybit API error: ${response.status} ${response.statusText}`)
        return []
      }

      const data: BybitKlineResponse = await response.json()

      if (data.retCode !== 0 || !data.result?.list || data.result.list.length === 0) {
        return []
      }

      // Normalize Bybit response to Kline format
      return data.result.list.map((item) => {
        const openTime = parseInt(item[0])
        const intervalMs = this.getIntervalMs(interval)

        return {
          openTime,
          closeTime: openTime + intervalMs - 1,
          open: parseFloat(item[1]),
          high: parseFloat(item[2]),
          low: parseFloat(item[3]),
          close: parseFloat(item[4]),
          volume: parseFloat(item[5]),
        }
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        logger.warn('KlineDataSource', 'Bybit request timeout')
      } else {
        logger.error('KlineDataSource', 'Error fetching from Bybit', error)
      }
      return []
    }
  }

  /**
   * Normalize symbol format
   * "BTC/USDT" -> "BTCUSDT"
   * "BTCUSDT" -> "BTCUSDT"
   */
  private normalizeSymbol(symbol: string): string {
    return symbol.replace('/', '').toUpperCase()
  }

  /**
   * Map our interval format to Binance/Bybit format
   */
  private mapInterval(interval: KlineInterval): string {
    const intervalMap: Record<KlineInterval, string> = {
      '1m': '1m',
      '5m': '5m',
      '15m': '15m',
      '1h': '1h',
      '4h': '4h',
      '1d': '1d',
    }
    return intervalMap[interval] || '1m'
  }

  /**
   * Get interval duration in milliseconds
   */
  private getIntervalMs(interval: KlineInterval): number {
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
}

// Singleton instance
export const klineDataSource = new KlineDataSource()

// CoinGecko Kline Data Source
// Fast, reliable chart data using CoinGecko's free API
// No API key required, high rate limits, excellent uptime

import type { Kline, KlineInterval } from '@/types/klines'

/**
 * CoinGecko OHLC response format
 * Returns array of arrays: [timestamp, open, high, low, close]
 */
type CoinGeckoOHLCResponse = Array<[number, number, number, number, number]>

/**
 * CoinGecko Kline Data Source
 * 
 * Uses CoinGecko's free OHLC API which is:
 * - Fast (typically < 200ms response time)
 * - Reliable (99.9% uptime)
 * - Free (no API key required)
 * - High rate limits (10-50 calls/minute)
 * 
 * Supports major trading pairs by mapping symbols to CoinGecko IDs
 */
export class CoinGeckoKlineSource {
  private readonly baseUrl = 'https://api.coingecko.com/api/v3'
  private readonly requestTimeout = 3_000 // 3 seconds

  /**
   * Symbol to CoinGecko ID mapping for major pairs
   * Format: "SYMBOL/USDT" -> "coingecko-id"
   */
  private readonly symbolMap: Record<string, string> = {
    'BTC/USDT': 'bitcoin',
    'ETH/USDT': 'ethereum',
    'BNB/USDT': 'binancecoin',
    'SOL/USDT': 'solana',
    'XRP/USDT': 'ripple',
    'ADA/USDT': 'cardano',
    'DOGE/USDT': 'dogecoin',
    'DOT/USDT': 'polkadot',
    'MATIC/USDT': 'matic-network',
    'AVAX/USDT': 'avalanche-2',
    'LINK/USDT': 'chainlink',
    'UNI/USDT': 'uniswap',
    'ATOM/USDT': 'cosmos',
    'LTC/USDT': 'litecoin',
    'ETC/USDT': 'ethereum-classic',
    'XLM/USDT': 'stellar',
    'ALGO/USDT': 'algorand',
    'AAVE/USDT': 'aave',
    'MKR/USDT': 'maker',
    'COMP/USDT': 'compound-governance-token',
    'SUSHI/USDT': 'sushi',
    'CRV/USDT': 'curve-dao-token',
    'YFI/USDT': 'yearn-finance',
    'SNX/USDT': 'havven',
    '1INCH/USDT': '1inch',
    'BAL/USDT': 'balancer',
    'ZRX/USDT': '0x',
    'ENJ/USDT': 'enjincoin',
    'MANA/USDT': 'decentraland',
    'SAND/USDT': 'the-sandbox',
    'AXS/USDT': 'axie-infinity',
    'GALA/USDT': 'gala',
    'CHZ/USDT': 'chiliz',
    'FLOW/USDT': 'flow',
    'ICP/USDT': 'internet-computer',
    'NEAR/USDT': 'near',
    'FTM/USDT': 'fantom',
    'HBAR/USDT': 'hedera-hashgraph',
    'EGLD/USDT': 'elrond-erd-2',
    'THETA/USDT': 'theta-token',
    'FIL/USDT': 'filecoin',
    'TRX/USDT': 'tron',
    'EOS/USDT': 'eos',
    'WAVES/USDT': 'waves',
    'ZEC/USDT': 'zcash',
    'DASH/USDT': 'dash',
    'BCH/USDT': 'bitcoin-cash',
    'XMR/USDT': 'monero',
  }

  /**
   * Fetch klines from CoinGecko
   * 
   * @param marketId - Market ID (e.g., "ethereum:BTC/USDT" or "all:BTC/USDT")
   * @param interval - Time interval
   * @param limit - Number of candles (max 365 for daily, 90 for hourly, etc.)
   */
  async fetchKlines(
    marketId: string,
    interval: KlineInterval,
    limit: number = 200
  ): Promise<Kline[]> {
    try {
      // Extract symbol from marketId
      const symbol = this.extractSymbol(marketId)
      if (!symbol) {
        return []
      }

      // Get CoinGecko ID
      const coinId = this.symbolMap[symbol]
      if (!coinId) {
        // Symbol not in our mapping - return empty (can be extended later)
        return []
      }

      // Map interval to CoinGecko days parameter
      const days = this.mapIntervalToDays(interval, limit)
      if (days === null) {
        return []
      }

      // Fetch OHLC data from CoinGecko
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout)

      const url = `${this.baseUrl}/coins/${coinId}/ohlc?vs_currency=usd&days=${days}`
      
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        console.warn(`[CoinGecko] API error: ${response.status} ${response.statusText}`)
        return []
      }

      const data: CoinGeckoOHLCResponse = await response.json()

      if (!Array.isArray(data) || data.length === 0) {
        return []
      }

      // Convert CoinGecko format to our Kline format
      // CoinGecko returns: [[timestamp, open, high, low, close], ...]
      const klines: Kline[] = data
        .map((item) => {
          const [timestamp, open, high, low, close] = item
          const intervalMs = this.getIntervalMs(interval)

          return {
            openTime: timestamp,
            closeTime: timestamp + intervalMs - 1,
            open,
            high,
            low,
            close,
            volume: 0, // CoinGecko OHLC doesn't include volume
          }
        })
        .slice(-limit) // Take only requested limit
        .sort((a, b) => a.openTime - b.openTime) // Ensure chronological order

      return klines
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.warn('[CoinGecko] Request timeout')
      } else {
        console.error('[CoinGecko] Error fetching klines:', error)
      }
      return []
    }
  }

  /**
   * Extract symbol from marketId
   * Handles formats like:
   * - "ethereum:BTC/USDT" -> "BTC/USDT"
   * - "all:BTC/USDT" -> "BTC/USDT"
   * - "bsc:BNB/USDT" -> "BNB/USDT"
   */
  private extractSymbol(marketId: string): string | null {
    if (marketId.includes('/')) {
      const parts = marketId.split(':')
      if (parts.length > 1) {
        // Everything after chain (e.g., "BTC/USDT" from "ethereum:BTC/USDT")
        return parts.slice(1).join(':')
      }
      return marketId
    }
    return null
  }

  /**
   * Map interval to CoinGecko days parameter
   * CoinGecko supports: 1, 7, 14, 30, 90, 180, 365 days
   */
  private mapIntervalToDays(interval: KlineInterval, limit: number): number | null {
    // Calculate approximate days needed based on interval and limit
    const intervalMinutes = this.getIntervalMinutes(interval)
    const totalMinutes = intervalMinutes * limit
    const totalDays = totalMinutes / (24 * 60)

    // Round up to nearest supported CoinGecko value
    if (totalDays <= 1) return 1
    if (totalDays <= 7) return 7
    if (totalDays <= 14) return 14
    if (totalDays <= 30) return 30
    if (totalDays <= 90) return 90
    if (totalDays <= 180) return 180
    return 365
  }

  /**
   * Get interval duration in minutes
   */
  private getIntervalMinutes(interval: KlineInterval): number {
    const map: Record<KlineInterval, number> = {
      '1m': 1,
      '5m': 5,
      '15m': 15,
      '1h': 60,
      '4h': 240,
      '1d': 1440,
    }
    return map[interval] || 1
  }

  /**
   * Get interval duration in milliseconds
   */
  private getIntervalMs(interval: KlineInterval): number {
    return this.getIntervalMinutes(interval) * 60 * 1000
  }

  /**
   * Check if a symbol is supported
   */
  isSymbolSupported(symbol: string): boolean {
    return symbol in this.symbolMap
  }

  /**
   * Get all supported symbols
   */
  getSupportedSymbols(): string[] {
    return Object.keys(this.symbolMap)
  }
}

// Singleton instance
export const coingeckoKlineSource = new CoinGeckoKlineSource()


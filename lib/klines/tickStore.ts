// Tick Store
// Stores price ticks for building klines from our own data
// Used when external OHLC providers don't have data for a token

/**
 * Price tick data point
 */
export type Tick = {
  timestamp: number  // Unix timestamp in milliseconds
  price: number      // Price at this timestamp
  volume24h?: number // Optional 24h volume for context
}

/**
 * In-memory tick store
 * Maps marketId to array of ticks
 * Automatically prunes old ticks (> 48h) to prevent memory leaks
 */
class TickStore {
  private tickMap: Record<string, Tick[]> = {}
  private readonly maxAgeMs = 48 * 60 * 60 * 1000 // 48 hours

  /**
   * Add a tick for a market
   * Automatically prunes old ticks
   */
  addTick(marketId: string, price: number, volume24h?: number): void {
    if (!this.tickMap[marketId]) {
      this.tickMap[marketId] = []
    }

    const now = Date.now()
    const tick: Tick = {
      timestamp: now,
      price,
      volume24h,
    }

    this.tickMap[marketId].push(tick)

    // Prune old ticks (> 48h)
    this.pruneOldTicks(marketId)
  }

  /**
   * Get all ticks for a market
   * Returns empty array if no ticks exist
   */
  getTicks(marketId: string): Tick[] {
    const ticks = this.tickMap[marketId] || []
    
    // Prune old ticks before returning
    this.pruneOldTicks(marketId)
    
    return [...ticks] // Return copy to prevent mutations
  }

  /**
   * Get ticks within a time range
   */
  getTicksInRange(marketId: string, startTime: number, endTime: number): Tick[] {
    const ticks = this.getTicks(marketId)
    return ticks.filter(
      (tick) => tick.timestamp >= startTime && tick.timestamp <= endTime
    )
  }

  /**
   * Clear all ticks for a market
   */
  clear(marketId: string): void {
    delete this.tickMap[marketId]
  }

  /**
   * Clear all ticks
   */
  clearAll(): void {
    this.tickMap = {}
  }

  /**
   * Get statistics (for debugging)
   */
  getStats(): { marketCount: number; totalTicks: number } {
    const marketCount = Object.keys(this.tickMap).length
    const totalTicks = Object.values(this.tickMap).reduce(
      (sum, ticks) => sum + ticks.length,
      0
    )
    return { marketCount, totalTicks }
  }

  /**
   * Prune ticks older than maxAgeMs
   */
  private pruneOldTicks(marketId: string): void {
    const ticks = this.tickMap[marketId]
    if (!ticks || ticks.length === 0) {
      return
    }

    const now = Date.now()
    const cutoff = now - this.maxAgeMs

    this.tickMap[marketId] = ticks.filter((tick) => tick.timestamp > cutoff)
  }
}

// Singleton instance
export const tickStore = new TickStore()


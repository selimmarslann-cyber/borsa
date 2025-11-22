// Orderbook Engine - Manages orderbook state and incremental updates
// Binance-style orderbook with snapshot + delta system

import type { OrderbookEntry } from '@/types/market'
import { WSPublisher } from './websocket-publisher'

/**
 * Orderbook Entry at a price level
 */
interface OrderbookLevel {
  price: number
  quantity: number // Total quantity at this price level
}

/**
 * Orderbook State for a market
 */
class OrderbookState {
  private bids = new Map<number, number>() // price -> quantity
  private asks = new Map<number, number>() // price -> quantity
  private version = 0
  private symbol: string

  constructor(symbol: string) {
    this.symbol = symbol
  }

  /**
   * Update bid level
   */
  updateBid(price: number, quantity: number): void {
    if (quantity <= 0) {
      this.bids.delete(price)
    } else {
      this.bids.set(price, quantity)
    }
    this.version++
  }

  /**
   * Update ask level
   */
  updateAsk(price: number, quantity: number): void {
    if (quantity <= 0) {
      this.asks.delete(price)
    } else {
      this.asks.set(price, quantity)
    }
    this.version++
  }

  /**
   * Get bid levels (sorted descending by price)
   */
  getBids(limit: number = 50): Array<[number, number]> {
    return Array.from(this.bids.entries())
      .sort((a, b) => b[0] - a[0]) // Sort descending by price
      .slice(0, limit)
      .map(([price, quantity]) => [price, quantity])
  }

  /**
   * Get ask levels (sorted ascending by price)
   */
  getAsks(limit: number = 50): Array<[number, number]> {
    return Array.from(this.asks.entries())
      .sort((a, b) => a[0] - b[0]) // Sort ascending by price
      .slice(0, limit)
      .map(([price, quantity]) => [price, quantity])
  }

  /**
   * Get best bid price
   */
  getBestBid(): number | undefined {
    const bids = this.getBids(1)
    return bids.length > 0 ? bids[0][0] : undefined
  }

  /**
   * Get best ask price
   */
  getBestAsk(): number | undefined {
    const asks = this.getAsks(1)
    return asks.length > 0 ? asks[0][0] : undefined
  }

  /**
   * Get current version
   */
  getVersion(): number {
    return this.version
  }

  /**
   * Calculate delta from previous state
   */
  calculateDelta(previousBids: Map<number, number>, previousAsks: Map<number, number>): {
    bids: Array<[number, number]>
    asks: Array<[number, number]>
  } {
    const deltaBids: Array<[number, number]> = []
    const deltaAsks: Array<[number, number]> = []

    // Check bid changes
    const allBidPrices = new Set([...this.bids.keys(), ...previousBids.keys()])
    for (const price of allBidPrices) {
      const currentQty = this.bids.get(price) || 0
      const previousQty = previousBids.get(price) || 0

      if (currentQty !== previousQty) {
        deltaBids.push([price, currentQty])
      }
    }

    // Check ask changes
    const allAskPrices = new Set([...this.asks.keys(), ...previousAsks.keys()])
    for (const price of allAskPrices) {
      const currentQty = this.asks.get(price) || 0
      const previousQty = previousAsks.get(price) || 0

      if (currentQty !== previousQty) {
        deltaAsks.push([price, currentQty])
      }
    }

    return { bids: deltaBids, asks: deltaAsks }
  }

  /**
   * Get snapshot for WebSocket
   */
  getSnapshot(limit: number = 50): {
    bids: Array<[number, number]>
    asks: Array<[number, number]>
    version: number
  } {
    return {
      bids: this.getBids(limit),
      asks: this.getAsks(limit),
      version: this.version,
    }
  }
}

/**
 * Orderbook Engine Manager
 * Manages orderbook state for all markets
 */
class OrderbookEngine {
  private orderbooks = new Map<string, OrderbookState>()
  private lastBroadcast = new Map<string, { bids: Map<number, number>; asks: Map<number, number>; version: number }>()
  private broadcastThrottle = new Map<string, NodeJS.Timeout>()

  /**
   * Update orderbook from orders
   */
  updateFromOrders(symbol: string, bids: Array<{ price: number; amount: number }>, asks: Array<{ price: number; amount: number }>): void {
    let orderbook = this.orderbooks.get(symbol)
    if (!orderbook) {
      orderbook = new OrderbookState(symbol)
      this.orderbooks.set(symbol, orderbook)
    }

    // Store previous state for delta calculation
    const previousBids = new Map(orderbook.getBids(1000).map(([p, q]) => [p, q]))
    const previousAsks = new Map(orderbook.getAsks(1000).map(([p, q]) => [p, q]))
    const previousVersion = orderbook.getVersion()

    // Clear and rebuild orderbook
    // In production, this should be incremental updates
    orderbook = new OrderbookState(symbol)

    // Update bids
    for (const bid of bids) {
      orderbook.updateBid(bid.price, bid.amount)
    }

    // Update asks
    for (const ask of asks) {
      orderbook.updateAsk(ask.price, ask.amount)
    }

    this.orderbooks.set(symbol, orderbook)

    // Calculate delta and broadcast (throttled)
    const delta = orderbook.calculateDelta(previousBids, previousAsks)

    if (delta.bids.length > 0 || delta.asks.length > 0) {
      this.throttledBroadcast(symbol, orderbook, delta)
    }

    // Update last broadcast state
    this.lastBroadcast.set(symbol, {
      bids: new Map(orderbook.getBids(1000).map(([p, q]) => [p, q])),
      asks: new Map(orderbook.getAsks(1000).map(([p, q]) => [p, q])),
      version: orderbook.getVersion(),
    })
  }

  /**
   * Throttled broadcast (debounce 50ms)
   */
  private throttledBroadcast(symbol: string, orderbook: OrderbookState, delta: { bids: Array<[number, number]>; asks: Array<[number, number]> }): void {
    // Clear existing throttle
    const existing = this.broadcastThrottle.get(symbol)
    if (existing) {
      clearTimeout(existing)
    }

    // Set new throttle
    const timeout = setTimeout(() => {
      this.broadcastOrderbookUpdate(symbol, orderbook, delta)
      this.broadcastThrottle.delete(symbol)
    }, 50) // 50ms debounce

    this.broadcastThrottle.set(symbol, timeout)
  }

  /**
   * Broadcast orderbook update
   */
  private broadcastOrderbookUpdate(symbol: string, orderbook: OrderbookState, delta: { bids: Array<[number, number]>; asks: Array<[number, number]> }): void {
    WSPublisher.publishOrderbookUpdate(symbol, delta.bids, delta.asks, orderbook.getVersion())
  }

  /**
   * Get orderbook snapshot
   */
  getSnapshot(symbol: string, limit: number = 50): {
    bids: Array<[number, number]>
    asks: Array<[number, number]>
    version: number
  } | null {
    const orderbook = this.orderbooks.get(symbol)
    if (!orderbook) {
      return null
    }

    return orderbook.getSnapshot(limit)
  }

  /**
   * Get best prices
   */
  getBestPrices(symbol: string): { bestBid?: number; bestAsk?: number } {
    const orderbook = this.orderbooks.get(symbol)
    if (!orderbook) {
      return {}
    }

    return {
      bestBid: orderbook.getBestBid(),
      bestAsk: orderbook.getBestAsk(),
    }
  }
}

// Singleton instance
export const orderbookEngine = new OrderbookEngine()


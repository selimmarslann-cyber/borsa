// Matching Engine for Spot Orders
// Binance-style order matching: price-time priority, user-to-user only
// Exchange never creates its own orders - only matches user orders

import { v4 as uuidv4 } from 'uuid'
import { db } from '../db'
import { WSPublisher } from '../server/websocket-publisher'
import { orderbookEngine } from '../server/orderbook-engine'
import { auditLogger } from '../server/audit-logger'
import type { Order, OrderInput, TradeExecution } from '@/types/exchange'
import type { Trade } from '@/types/market'

/**
 * Matching Engine
 * Handles order matching for spot trading
 */
export class MatchingEngine {
  /**
   * Place a new order and match it with existing orders
   * @param userId - User ID placing the order
   * @param orderInput - Order input data
   * @returns Order with execution results
   */
  static async placeOrder(
    userId: string,
    orderInput: OrderInput
  ): Promise<{
    order: Order
    trades: TradeExecution[]
  }> {
    // TODO: Add balance validation and market validation
    // For now, we'll skip these for demo purposes

    // Get market
    const market = db.getMarket(orderInput.marketSymbol)
    if (!market) {
      throw new Error(`Market not found: ${orderInput.marketSymbol}`)
    }

    // Validate price for limit and stop_limit orders
    if ((orderInput.type === 'limit' || orderInput.type === 'stop_limit') && (!orderInput.price || orderInput.price <= 0)) {
      throw new Error('Limit and Stop-Limit orders must have a valid price > 0')
    }

    // Convert stop_limit to limit for matching (stop_limit is just a marker)
    if (orderInput.type === 'stop_limit') {
      orderInput.type = 'limit'
    }

    // Validate quantity
    if (!orderInput.quantity || orderInput.quantity <= 0) {
      throw new Error('Quantity must be > 0')
    }

    // Create new order
    const order: Order = {
      id: `order-${uuidv4()}`,
      market_id: market.id,
      market_symbol: orderInput.marketSymbol,
      user_id: userId,
      type: orderInput.type,
      side: orderInput.side,
      price: orderInput.price,
      quantity: orderInput.quantity,
      filled_quantity: 0,
      status: 'open',
      created_at: new Date(),
      updated_at: new Date(),
    }

    // Save order to database
    db.createOrder(order)

    // Find matching opposite-side orders
    const matchingOrders = this.findMatchingOrders(order)

    // Execute matches
    const trades: TradeExecution[] = []
    const remainingQuantity = order.quantity

    for (const oppositeOrder of matchingOrders) {
      if (order.filled_quantity >= order.quantity) {
        break // Order is fully filled
      }

      // Skip self-trading (same user)
      if (oppositeOrder.user_id === order.user_id) {
        continue
      }

      // Calculate trade quantity
      const oppositeRemainingQuantity = oppositeOrder.quantity - oppositeOrder.filled_quantity
      const orderRemainingQuantity = order.quantity - order.filled_quantity
      const tradeQuantity = Math.min(orderRemainingQuantity, oppositeRemainingQuantity)

      // Determine execution price (maker's price - price-time priority)
      const executionPrice = oppositeOrder.price!
      if (!executionPrice || executionPrice <= 0) {
        console.error('Invalid execution price:', executionPrice)
        continue
      }

      // Create trade execution
      const trade = this.createTradeExecution(order, oppositeOrder, executionPrice, tradeQuantity)
      trades.push(trade)

      // Update order filled quantities
      order.filled_quantity += tradeQuantity
      oppositeOrder.filled_quantity += tradeQuantity

      // Update opposite order status
      if (oppositeOrder.filled_quantity >= oppositeOrder.quantity) {
        oppositeOrder.status = 'filled'
        oppositeOrder.executed_at = new Date()
      } else {
        oppositeOrder.status = 'partially_filled'
      }
      oppositeOrder.updated_at = new Date()
      db.updateOrder(oppositeOrder.id, oppositeOrder)

      // Record trade in trades table (for market stats)
      this.recordTrade(trade)
    }

    // Update order status
    if (order.filled_quantity >= order.quantity) {
      order.status = 'filled'
      order.executed_at = new Date()
    } else if (order.filled_quantity > 0) {
      order.status = 'partially_filled'
    } else {
      order.status = 'open'
    }
    order.updated_at = new Date()
    db.updateOrder(order.id, order)

    // Publish order update via WebSocket
    if (trades.length > 0 || order.status !== 'open') {
      WSPublisher.publishOrderUpdate(userId, order)
    }

    // Publish trades, audit log, and update orderbook
    for (const trade of trades) {
      // Audit log trade
      auditLogger.logTrade({
        id: trade.id,
        marketSymbol: trade.market_symbol,
        price: trade.price,
        quantity: trade.quantity,
        side: trade.side,
        takerId: userId,
        makerId: matchingOrders[0]?.user_id || 'unknown',
        takerOrderId: order.id,
        makerOrderId: matchingOrders[0]?.id || 'unknown',
      })

      // Publish trade to market channel
      WSPublisher.publishTrade(orderInput.marketSymbol, trade)

      // Publish trade to user channel
      WSPublisher.publishUserTrade(userId, trade)
    }

    // Audit log order placement
    auditLogger.logOrderPlaced({
      id: order.id,
      marketSymbol: order.market_symbol,
      userId,
      side: order.side,
      type: order.type,
      price: order.price,
      quantity: order.quantity,
    })

    // Audit log order status change
    if (order.status !== 'open') {
      auditLogger.logOrderStatusChange({
        id: order.id,
        marketSymbol: order.market_symbol,
        userId,
        oldStatus: 'open',
        newStatus: order.status,
        filledQuantity: order.filled_quantity,
        quantity: order.quantity,
      })
    }

    // Update orderbook and broadcast
    if (trades.length > 0) {
      this.updateOrderbook(orderInput.marketSymbol)
    }

    return {
      order,
      trades,
    }
  }

  /**
   * Update orderbook and broadcast changes
   */
  private static updateOrderbook(marketSymbol: string): void {
    // Get open orders for this market
    const openOrders = db.getOpenOrders(marketSymbol)

    // Aggregate by price level
    const bidMap = new Map<number, number>()
    const askMap = new Map<number, number>()

    for (const order of openOrders) {
      if (!order.price) continue

      const remainingQuantity = order.quantity - order.filled_quantity
      if (remainingQuantity <= 0) continue

      if (order.side === 'buy') {
        const currentQty = bidMap.get(order.price) || 0
        bidMap.set(order.price, currentQty + remainingQuantity)
      } else {
        const currentQty = askMap.get(order.price) || 0
        askMap.set(order.price, currentQty + remainingQuantity)
      }
    }

    // Convert to arrays
    const bids = Array.from(bidMap.entries()).map(([price, amount]) => ({ price, amount }))
    const asks = Array.from(askMap.entries()).map(([price, amount]) => ({ price, amount }))

    // Update orderbook engine
    orderbookEngine.updateFromOrders(marketSymbol, bids, asks)
  }

  /**
   * Find matching opposite-side orders sorted by price-time priority
   * @param order - New order to match
   * @returns Array of matching orders sorted by priority
   */
  private static findMatchingOrders(order: Order): Order[] {
    // Get open orders for this market
    const openOrders = db.getOpenOrders(order.market_symbol)

    // Filter opposite-side orders
    const oppositeSide = order.side === 'buy' ? 'sell' : 'buy'
    let matchingOrders = openOrders.filter((o) => o.side === oppositeSide && o.user_id !== order.user_id)

    if (order.type === 'limit') {
      // Limit order: match with orders at price or better
      if (order.side === 'buy') {
        // Buy limit: match with sells where askPrice <= buyPrice
        matchingOrders = matchingOrders.filter((o) => o.price && o.price <= order.price!)
        // Sort by price ASC (lowest first), then createdAt ASC (earliest first)
        matchingOrders.sort((a, b) => {
          if (a.price! !== b.price!) {
            return a.price! - b.price!
          }
          return a.created_at.getTime() - b.created_at.getTime()
        })
      } else {
        // Sell limit: match with buys where bidPrice >= sellPrice
        matchingOrders = matchingOrders.filter((o) => o.price && o.price >= order.price!)
        // Sort by price DESC (highest first), then createdAt ASC (earliest first)
        matchingOrders.sort((a, b) => {
          if (a.price! !== b.price!) {
            return b.price! - a.price!
          }
          return a.created_at.getTime() - b.created_at.getTime()
        })
      }
    } else {
      // Market order: match with all opposite-side orders
      if (order.side === 'buy') {
        // Market buy: sort asks by price ASC (lowest first), then createdAt ASC
        matchingOrders.sort((a, b) => {
          if (a.price! !== b.price!) {
            return a.price! - b.price!
          }
          return a.created_at.getTime() - b.created_at.getTime()
        })
      } else {
        // Market sell: sort bids by price DESC (highest first), then createdAt ASC
        matchingOrders.sort((a, b) => {
          if (a.price! !== b.price!) {
            return b.price! - a.price!
          }
          return a.created_at.getTime() - b.created_at.getTime()
        })
      }
    }

    return matchingOrders
  }

  /**
   * Create a trade execution record
   * @param takerOrder - Taker order (new order)
   * @param makerOrder - Maker order (resting order)
   * @param price - Execution price
   * @param quantity - Trade quantity
   * @returns Trade execution record
   */
  private static createTradeExecution(
    takerOrder: Order,
    makerOrder: Order,
    price: number,
    quantity: number
  ): TradeExecution {
    return {
      id: `trade-${uuidv4()}`,
      market_id: takerOrder.market_id,
      market_symbol: takerOrder.market_symbol,
      price,
      quantity,
      side: takerOrder.side,
      maker_order_id: makerOrder.id,
      taker_order_id: takerOrder.id,
      executed_at: new Date(),
    }
  }

  /**
   * Record trade in trades table (for market stats and recent trades)
   * @param tradeExecution - Trade execution record
   */
  private static recordTrade(tradeExecution: TradeExecution): void {
    const trade: Trade = {
      id: tradeExecution.id,
      market_id: tradeExecution.market_id,
      market_symbol: tradeExecution.market_symbol,
      price: tradeExecution.price,
      quantity: tradeExecution.quantity,
      side: tradeExecution.side,
      timestamp: tradeExecution.executed_at,
      executed_at: tradeExecution.executed_at,
    }

    db.addTrade(trade)
  }

  /**
   * Cancel an order
   * @param orderId - Order ID to cancel
   * @param userId - User ID (must own the order)
   * @returns Canceled order
   */
  static cancelOrder(orderId: string, userId: string): Order {
    const order = db.getOrder(orderId)
    if (!order) {
      throw new Error(`Order not found: ${orderId}`)
    }

    // Check ownership
    if (order.user_id !== userId) {
      throw new Error('Unauthorized: Cannot cancel another user\'s order')
    }

    // Check if order can be canceled
    if (order.status === 'filled') {
      throw new Error('Cannot cancel filled order')
    }
    if (order.status === 'canceled') {
      throw new Error('Order already canceled')
    }

    // Update order status
    order.status = 'canceled'
    order.updated_at = new Date()
    db.updateOrder(orderId, order)

    return order
  }
}


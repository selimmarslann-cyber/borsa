// Stop-Market Order Trigger Service
// Monitors prices and triggers stop orders when conditions are met

import { db } from '../db'
import { MatchingEngine } from './matchingEngine'
import { OCOOrderManager } from './ocoOrderManager'
import { auditLogger } from '../server/audit-logger'
import type { StopOrder, StopOrderInput } from '@/types/stop-order'
import type { OrderInput } from '@/types/exchange'

/**
 * Stop Order Trigger Service
 * Handles stop-market order triggering logic
 */
export class StopOrderTrigger {
  /**
   * Check and trigger stop orders for a market
   * @param marketSymbol - Market symbol to check
   * @param currentPrice - Current market price
   */
  static async checkAndTriggerStopOrders(
    marketSymbol: string,
    currentPrice: number
  ): Promise<void> {
    // Get active stop orders for this market
    const activeStopOrders = db.getActiveStopOrders(marketSymbol)

    for (const stopOrder of activeStopOrders) {
      try {
        // Check if stop order should trigger
        const shouldTrigger = this.shouldTriggerStopOrder(stopOrder, currentPrice)

        if (shouldTrigger) {
          // Trigger the stop order
          await this.triggerStopOrder(stopOrder)
        }
      } catch (error) {
        console.error(`Error processing stop order ${stopOrder.id}:`, error)
        // Continue with other stop orders
      }
    }
  }

  /**
   * Check if a stop order should trigger based on current price
   * Handles regular stops, stop-limit, OCO, and trailing stop
   * @param stopOrder - Stop order to check
   * @param currentPrice - Current market price
   * @returns true if stop order should trigger
   */
  private static shouldTriggerStopOrder(
    stopOrder: StopOrder,
    currentPrice: number
  ): boolean {
    if (stopOrder.status !== 'active') {
      return false
    }

    // Handle trailing stop separately
    if (stopOrder.order_type === 'trailing_stop') {
      return this.shouldTriggerTrailingStop(stopOrder, currentPrice)
    }

    // Regular stop, stop-limit, and OCO legs
    // Sell stop: triggers when price falls to or below trigger price
    // (stop-loss: sell when price drops)
    if (stopOrder.side === 'sell') {
      return currentPrice <= stopOrder.trigger_price
    }

    // Buy stop: triggers when price rises to or above trigger price
    // (stop-buy: buy when price breaks above resistance)
    if (stopOrder.side === 'buy') {
      return currentPrice >= stopOrder.trigger_price
    }

    return false
  }

  /**
   * Check if trailing stop should trigger and update reference price
   * Trailing stop follows price: price rises → stop rises, price falls → stop triggers
   * @param stopOrder - Trailing stop order to check
   * @param currentPrice - Current market price
   * @returns true if trailing stop should trigger
   */
  private static shouldTriggerTrailingStop(
    stopOrder: StopOrder,
    currentPrice: number
  ): boolean {
    if (!stopOrder.trailing_offset_pct || stopOrder.trailing_offset_pct <= 0) {
      return false // Invalid trailing offset
    }

    const lastReference = stopOrder.last_reference_price || stopOrder.trigger_price

    // For sell trailing stop (stop-loss):
    // - Price rises → update reference price, recalculate trigger (price * (1 - offset))
    // - Price falls → keep trigger, check if price <= trigger
    if (stopOrder.side === 'sell') {
      if (currentPrice > lastReference) {
        // Price rose: update reference and recalculate trigger
        const newTriggerPrice = currentPrice * (1 - stopOrder.trailing_offset_pct)
        db.updateStopOrder(stopOrder.id, {
          last_reference_price: currentPrice,
          trigger_price: newTriggerPrice,
        })
        return false // Don't trigger, just updated
      } else {
        // Price fell: check if it reached trigger
        return currentPrice <= stopOrder.trigger_price
      }
    }

    // For buy trailing stop (take-profit):
    // - Price falls → update reference price, recalculate trigger (price * (1 + offset))
    // - Price rises → keep trigger, check if price >= trigger
    if (stopOrder.side === 'buy') {
      if (currentPrice < lastReference) {
        // Price fell: update reference and recalculate trigger
        const newTriggerPrice = currentPrice * (1 + stopOrder.trailing_offset_pct)
        db.updateStopOrder(stopOrder.id, {
          last_reference_price: currentPrice,
          trigger_price: newTriggerPrice,
        })
        return false // Don't trigger, just updated
      } else {
        // Price rose: check if it reached trigger
        return currentPrice >= stopOrder.trigger_price
      }
    }

    return false
  }

  /**
   * Trigger a stop order (convert to market or limit order based on order type)
   * @param stopOrder - Stop order to trigger
   */
  private static async triggerStopOrder(stopOrder: StopOrder): Promise<void> {
    // Mark stop order as triggered (atomic operation)
    const updated = db.getStopOrder(stopOrder.id)
    if (!updated || updated.status !== 'active') {
      // Stop order was already triggered or canceled
      return
    }

    // Update stop order status to triggered
    db.updateStopOrder(stopOrder.id, {
      status: 'triggered',
      triggered_at: new Date(),
    })

    try {
      let orderInput: OrderInput

      // Determine order type based on conditional order type
      if (stopOrder.order_type === 'stop_limit') {
        // Stop-Limit: triggers a limit order
        if (!stopOrder.limit_price || stopOrder.limit_price <= 0) {
          throw new Error('Stop-Limit order must have a valid limit price')
        }

        orderInput = {
          marketSymbol: stopOrder.market_symbol,
          side: stopOrder.side,
          type: 'stop_limit', // Will be converted to 'limit' by matching engine
          price: stopOrder.limit_price,
          quantity: stopOrder.quantity,
        }
      } else if (stopOrder.order_type === 'stop_market') {
        // Stop-Market: triggers a market order
        orderInput = {
          marketSymbol: stopOrder.market_symbol,
          side: stopOrder.side,
          type: 'market',
          quantity: stopOrder.quantity,
        }
      } else {
        // OCO and Trailing Stop handled separately
        return
      }

      // Audit log stop trigger
      auditLogger.logStopTriggered({
        id: stopOrder.id,
        marketSymbol: stopOrder.market_symbol,
        userId: stopOrder.user_id,
        orderType: stopOrder.order_type,
        quantity: stopOrder.quantity,
        triggerPrice: stopOrder.trigger_price,
      })

      // Place order via matching engine
      await MatchingEngine.placeOrder(stopOrder.user_id, orderInput)

      console.log(`Stop order ${stopOrder.id} triggered and converted to ${orderInput.type} order`)

      // If this is an OCO leg, cancel the other leg
      if (stopOrder.order_type === 'oco' && stopOrder.parent_order_id) {
        await OCOOrderManager.handleOCOLegTrigger(stopOrder.id)
      }
    } catch (error) {
      console.error(`Error placing order for stop order ${stopOrder.id}:`, error)
      // Stop order is already marked as triggered, so we don't retry
      // In production, you might want to add retry logic or error handling
    }
  }

  /**
   * Create a new stop order (Stop-Market or Stop-Limit)
   * @param userId - User ID creating the stop order
   * @param stopOrderInput - Stop order input data
   * @returns Created stop order
   */
  static createStopOrder(userId: string, stopOrderInput: StopOrderInput): StopOrder {
    // Get market
    const market = db.getMarket(stopOrderInput.marketSymbol)
    if (!market) {
      throw new Error(`Market not found: ${stopOrderInput.marketSymbol}`)
    }

    // Validate trigger price
    if (!stopOrderInput.triggerPrice || stopOrderInput.triggerPrice <= 0) {
      throw new Error('Trigger price must be > 0')
    }

    // Validate quantity
    if (!stopOrderInput.quantity || stopOrderInput.quantity <= 0) {
      throw new Error('Quantity must be > 0')
    }

    // Determine order type (default: stop_market)
    const orderType = stopOrderInput.orderType || 'stop_market'

    // Validate limit price for stop_limit
    if (orderType === 'stop_limit') {
      if (!stopOrderInput.limitPrice || stopOrderInput.limitPrice <= 0) {
        throw new Error('Stop-Limit orders must have a valid limit price')
      }
    }

    // Create stop order
    const stopOrder: StopOrder = {
      id: `stop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId,
      market_id: market.id,
      market_symbol: stopOrderInput.marketSymbol,
      side: stopOrderInput.side,
      trigger_price: stopOrderInput.triggerPrice,
      order_type: orderType,
      limit_price: stopOrderInput.limitPrice,
      quantity: stopOrderInput.quantity,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    // Save to database
    db.createStopOrder(stopOrder)

    return stopOrder
  }

  /**
   * Create a new Stop-Limit order
   * @param userId - User ID creating the stop order
   * @param stopLimitInput - Stop-Limit order input data
   * @returns Created stop order
   */
  static createStopLimitOrder(userId: string, stopLimitInput: import('@/types/stop-order').StopLimitOrderInput): StopOrder {
    return this.createStopOrder(userId, {
      marketSymbol: stopLimitInput.marketSymbol,
      side: stopLimitInput.side,
      triggerPrice: stopLimitInput.triggerPrice,
      limitPrice: stopLimitInput.limitPrice,
      quantity: stopLimitInput.quantity,
      orderType: 'stop_limit',
    })
  }

  /**
   * Create a new Trailing Stop order
   * @param userId - User ID creating the trailing stop
   * @param trailingInput - Trailing stop input data
   * @returns Created trailing stop order
   */
  static createTrailingStopOrder(userId: string, trailingInput: import('@/types/stop-order').TrailingStopOrderInput): StopOrder {
    // Get market
    const market = db.getMarket(trailingInput.marketSymbol)
    if (!market) {
      throw new Error(`Market not found: ${trailingInput.marketSymbol}`)
    }

    // Validate quantity
    if (!trailingInput.quantity || trailingInput.quantity <= 0) {
      throw new Error('Quantity must be > 0')
    }

    // Validate trailing offset
    if (!trailingInput.trailingOffsetPct || trailingInput.trailingOffsetPct <= 0 || trailingInput.trailingOffsetPct >= 1) {
      throw new Error('Trailing offset must be > 0 and < 1 (e.g., 0.02 for 2%)')
    }

    // Get current price for initial trigger price
    const stats = db.getMarketStats(trailingInput.marketSymbol)
    const currentPrice = stats?.last_price || trailingInput.triggerPrice || 0

    if (currentPrice <= 0) {
      throw new Error('Current price not available. Please provide triggerPrice or wait for market data.')
    }

    // Calculate initial trigger price based on side and trailing offset
    let initialTriggerPrice: number
    if (trailingInput.side === 'sell') {
      // Sell trailing stop: initial trigger = current * (1 - offset)
      initialTriggerPrice = currentPrice * (1 - trailingInput.trailingOffsetPct)
    } else {
      // Buy trailing stop: initial trigger = current * (1 + offset)
      initialTriggerPrice = currentPrice * (1 + trailingInput.trailingOffsetPct)
    }

    // Create trailing stop order
    const trailingStop: StopOrder = {
      id: `trailing-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId,
      market_id: market.id,
      market_symbol: trailingInput.marketSymbol,
      side: trailingInput.side,
      trigger_price: initialTriggerPrice,
      order_type: 'trailing_stop',
      quantity: trailingInput.quantity,
      trailing_offset_pct: trailingInput.trailingOffsetPct,
      last_reference_price: currentPrice, // Initial reference price
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    // Save to database
    db.createStopOrder(trailingStop)

    return trailingStop
  }

  /**
   * Cancel a stop order
   * @param stopOrderId - Stop order ID to cancel
   * @param userId - User ID (must own the stop order)
   * @returns Canceled stop order
   */
  static cancelStopOrder(stopOrderId: string, userId: string): StopOrder {
    const stopOrder = db.getStopOrder(stopOrderId)
    if (!stopOrder) {
      throw new Error(`Stop order not found: ${stopOrderId}`)
    }

    // Check ownership
    if (stopOrder.user_id !== userId) {
      throw new Error('Unauthorized: Cannot cancel another user\'s stop order')
    }

    // Check if stop order can be canceled
    if (stopOrder.status === 'triggered') {
      throw new Error('Cannot cancel triggered stop order')
    }
    if (stopOrder.status === 'canceled') {
      throw new Error('Stop order already canceled')
    }

    // Update stop order status
    db.updateStopOrder(stopOrderId, {
      status: 'canceled',
    })

    return { ...stopOrder, status: 'canceled' }
  }
}


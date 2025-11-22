// OCO (One Cancels Other) Order Manager
// Manages OCO orders with two legs: profit (take-profit) + stop (stop-loss)

import { db } from '../db'
import { MatchingEngine } from './matchingEngine'
import { StopOrderTrigger } from './stopOrderTrigger'
import type { StopOrder, OCOOrderInput } from '@/types/stop-order'
import type { OrderInput } from '@/types/exchange'

/**
 * OCO Order Manager
 * Handles One Cancels Other orders (take-profit + stop-loss)
 */
export class OCOOrderManager {
  /**
   * Create an OCO order (two legs: profit + stop)
   * @param userId - User ID creating the OCO order
   * @param ocoInput - OCO order input data
   * @returns Created OCO orders (both legs)
   */
  static createOCOOrder(userId: string, ocoInput: OCOOrderInput): {
    profitLeg: StopOrder
    stopLeg: StopOrder
  } {
    // Get market
    const market = db.getMarket(ocoInput.marketSymbol)
    if (!market) {
      throw new Error(`Market not found: ${ocoInput.marketSymbol}`)
    }

    // Validate quantity
    if (!ocoInput.quantity || ocoInput.quantity <= 0) {
      throw new Error('Quantity must be > 0')
    }

    // Validate prices
    if (!ocoInput.profitTriggerPrice || ocoInput.profitTriggerPrice <= 0) {
      throw new Error('Profit trigger price must be > 0')
    }
    if (!ocoInput.profitLimitPrice || ocoInput.profitLimitPrice <= 0) {
      throw new Error('Profit limit price must be > 0')
    }
    if (!ocoInput.stopTriggerPrice || ocoInput.stopTriggerPrice <= 0) {
      throw new Error('Stop trigger price must be > 0')
    }

    // Validate price relationships (depends on side)
    if (ocoInput.side === 'sell') {
      // For sell orders:
      // - Profit leg: price goes UP (profitTriggerPrice > current, profitLimitPrice > profitTriggerPrice)
      // - Stop leg: price goes DOWN (stopTriggerPrice < current, stopLimitPrice < stopTriggerPrice)
      if (ocoInput.profitTriggerPrice <= ocoInput.stopTriggerPrice) {
        throw new Error('For sell orders: profit trigger must be > stop trigger')
      }
    } else {
      // For buy orders:
      // - Profit leg: price goes DOWN (profitTriggerPrice < current, profitLimitPrice < profitTriggerPrice)
      // - Stop leg: price goes UP (stopTriggerPrice > current, stopLimitPrice > stopTriggerPrice)
      if (ocoInput.profitTriggerPrice >= ocoInput.stopTriggerPrice) {
        throw new Error('For buy orders: profit trigger must be < stop trigger')
      }
    }

    // Generate OCO group ID
    const ocoGroupId = `oco-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Create profit leg (take-profit)
    const profitLeg: StopOrder = {
      id: `${ocoGroupId}-profit`,
      user_id: userId,
      market_id: market.id,
      market_symbol: ocoInput.marketSymbol,
      side: ocoInput.side,
      trigger_price: ocoInput.profitTriggerPrice,
      limit_price: ocoInput.profitLimitPrice,
      order_type: 'oco',
      quantity: ocoInput.quantity,
      parent_order_id: ocoGroupId, // Links both legs
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    // Create stop leg (stop-loss)
    const stopLeg: StopOrder = {
      id: `${ocoGroupId}-stop`,
      user_id: userId,
      market_id: market.id,
      market_symbol: ocoInput.marketSymbol,
      side: ocoInput.side,
      trigger_price: ocoInput.stopTriggerPrice,
      limit_price: ocoInput.stopLimitPrice, // Optional, defaults to market if not provided
      order_type: ocoInput.stopLimitPrice ? 'oco' : 'stop_market', // Use stop_limit if limitPrice provided, else stop_market
      quantity: ocoInput.quantity,
      parent_order_id: ocoGroupId, // Links both legs
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
    }

    // Save both legs to database
    db.createStopOrder(profitLeg)
    db.createStopOrder(stopLeg)

    return {
      profitLeg,
      stopLeg,
    }
  }

  /**
   * Cancel OCO order (cancels both legs)
   * @param ocoGroupId - OCO group ID (parent_order_id)
   * @param userId - User ID (must own the OCO order)
   */
  static cancelOCOOrder(ocoGroupId: string, userId: string): {
    profitLeg: StopOrder
    stopLeg: StopOrder
  } {
    // Get both legs
    const allStopOrders = db.getStopOrders({ userId })
    const profitLeg = allStopOrders.find(
      (o) => o.parent_order_id === ocoGroupId && o.id.includes('-profit')
    )
    const stopLeg = allStopOrders.find(
      (o) => o.parent_order_id === ocoGroupId && o.id.includes('-stop')
    )

    if (!profitLeg || !stopLeg) {
      throw new Error(`OCO order not found: ${ocoGroupId}`)
    }

    // Check ownership
    if (profitLeg.user_id !== userId || stopLeg.user_id !== userId) {
      throw new Error('Unauthorized: Cannot cancel another user\'s OCO order')
    }

    // Cancel profit leg
    if (profitLeg.status === 'active') {
      db.updateStopOrder(profitLeg.id, { status: 'canceled' })
      profitLeg.status = 'canceled'
    }

    // Cancel stop leg
    if (stopLeg.status === 'active') {
      db.updateStopOrder(stopLeg.id, { status: 'canceled' })
      stopLeg.status = 'canceled'
    }

    return {
      profitLeg,
      stopLeg,
    }
  }

  /**
   * Handle OCO leg trigger (cancel the other leg)
   * Called when one OCO leg is triggered
   * @param triggeredLegId - ID of the triggered leg
   */
  static async handleOCOLegTrigger(triggeredLegId: string): Promise<void> {
    const triggeredLeg = db.getStopOrder(triggeredLegId)
    if (!triggeredLeg || !triggeredLeg.parent_order_id) {
      return // Not an OCO leg
    }

    const ocoGroupId = triggeredLeg.parent_order_id

    // Get both legs
    const allStopOrders = db.getStopOrders({})
    const profitLeg = allStopOrders.find(
      (o) => o.parent_order_id === ocoGroupId && o.id.includes('-profit')
    )
    const stopLeg = allStopOrders.find(
      (o) => o.parent_order_id === ocoGroupId && o.id.includes('-stop')
    )

    if (!profitLeg || !stopLeg) {
      return
    }

    // Cancel the other leg
    const otherLeg = triggeredLeg.id === profitLeg.id ? stopLeg : profitLeg

    if (otherLeg.status === 'active') {
      db.updateStopOrder(otherLeg.id, {
        status: 'canceled',
      })
      console.log(`OCO leg ${otherLeg.id} canceled because other leg ${triggeredLeg.id} was triggered`)
    }
  }
}


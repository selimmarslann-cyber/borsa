// Risk Guardrails for Order Validation
// Min/max order size, price tick, slippage protection, notional checks

import type { OrderInput } from '@/types/exchange'
import type { MarketMetadata } from '@/types/market'

/**
 * Market Trading Rules
 * Defines constraints for each market
 */
export interface MarketTradingRules {
  marketSymbol: string
  minOrderSize: number // Minimum order size in base asset
  maxOrderSize: number // Maximum order size in base asset
  minNotional: number // Minimum order value in quote asset (USDT)
  maxNotional: number // Maximum order value in quote asset (USDT)
  priceTick: number // Minimum price increment (e.g., 0.01, 0.0001)
  amountTick: number // Minimum amount increment (e.g., 0.001)
  maxSlippagePct?: number // Maximum allowed slippage (e.g., 1% = 0.01)
}

/**
 * Default trading rules for demo markets
 */
const DEFAULT_TRADING_RULES: MarketTradingRules = {
  marketSymbol: '*',
  minOrderSize: 0.001,
  maxOrderSize: 1000000,
  minNotional: 10, // Minimum $10 order value
  maxNotional: 1000000, // Maximum $1M order value
  priceTick: 0.00000001, // 8 decimal places
  amountTick: 0.00000001, // 8 decimal places
  maxSlippagePct: 0.05, // 5% max slippage
}

/**
 * Market-specific trading rules
 */
const MARKET_RULES: Record<string, Partial<MarketTradingRules>> = {
  'BTC/USDT': {
    minOrderSize: 0.00001,
    maxOrderSize: 100,
    minNotional: 10,
    priceTick: 0.01,
    amountTick: 0.00001,
  },
  'ETH/USDT': {
    minOrderSize: 0.001,
    maxOrderSize: 1000,
    minNotional: 10,
    priceTick: 0.01,
    amountTick: 0.001,
  },
  // Add more market-specific rules as needed
}

/**
 * Get trading rules for a market
 */
export function getMarketTradingRules(marketSymbol: string): MarketTradingRules {
  const marketSpecificRules = MARKET_RULES[marketSymbol] || {}
  return {
    ...DEFAULT_TRADING_RULES,
    ...marketSpecificRules,
    marketSymbol,
  }
}

/**
 * Validate order against market trading rules
 */
export function validateOrder(orderInput: OrderInput, currentPrice: number): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []
  const rules = getMarketTradingRules(orderInput.marketSymbol)

  // Validate quantity
  if (!orderInput.quantity || orderInput.quantity <= 0) {
    errors.push('Quantity must be > 0')
  } else {
    if (orderInput.quantity < rules.minOrderSize) {
      errors.push(`Minimum order size: ${rules.minOrderSize} ${orderInput.marketSymbol.split('/')[0]}`)
    }
    if (orderInput.quantity > rules.maxOrderSize) {
      errors.push(`Maximum order size: ${rules.maxOrderSize} ${orderInput.marketSymbol.split('/')[0]}`)
    }

    // Validate amount tick
    const remainder = orderInput.quantity % rules.amountTick
    if (remainder > 0.00000001) { // Floating point tolerance
      errors.push(`Amount must be a multiple of ${rules.amountTick}`)
    }
  }

  // Validate price (for limit orders)
  if (orderInput.type === 'limit' || orderInput.type === 'stop_limit') {
    if (!orderInput.price || orderInput.price <= 0) {
      errors.push('Price is required for limit orders')
    } else {
      // Validate price tick
      const remainder = orderInput.price % rules.priceTick
      if (remainder > 0.00000001) { // Floating point tolerance
        errors.push(`Price must be a multiple of ${rules.priceTick}`)
      }

      // Validate notional (order value)
      const notional = orderInput.price * orderInput.quantity
      if (notional < rules.minNotional) {
        errors.push(`Minimum order value: $${rules.minNotional} USDT`)
      }
      if (notional > rules.maxNotional) {
        errors.push(`Maximum order value: $${rules.maxNotional} USDT`)
      }

      // Validate slippage for limit orders (price vs current price)
      if (rules.maxSlippagePct && currentPrice > 0) {
        if (orderInput.side === 'buy') {
          // Buy limit: price should not be too far above current price
          const slippage = (orderInput.price - currentPrice) / currentPrice
          if (slippage > rules.maxSlippagePct) {
            errors.push(`Buy price too high. Maximum slippage: ${(rules.maxSlippagePct * 100).toFixed(2)}%`)
          }
        } else {
          // Sell limit: price should not be too far below current price
          const slippage = (currentPrice - orderInput.price) / currentPrice
          if (slippage > rules.maxSlippagePct) {
            errors.push(`Sell price too low. Maximum slippage: ${(rules.maxSlippagePct * 100).toFixed(2)}%`)
          }
        }
      }
    }
  }

  // Validate market order notional
  if (orderInput.type === 'market' && currentPrice > 0) {
    const estimatedNotional = currentPrice * orderInput.quantity
    if (estimatedNotional < rules.minNotional) {
      errors.push(`Minimum order value: $${rules.minNotional} USDT`)
    }
    if (estimatedNotional > rules.maxNotional) {
      errors.push(`Maximum order value: $${rules.maxNotional} USDT`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Round price to valid tick
 */
export function roundPrice(price: number, priceTick: number): number {
  return Math.round(price / priceTick) * priceTick
}

/**
 * Round amount to valid tick
 */
export function roundAmount(amount: number, amountTick: number): number {
  return Math.round(amount / amountTick) * amountTick
}

/**
 * Calculate slippage percentage
 */
export function calculateSlippagePct(executionPrice: number, expectedPrice: number): number {
  if (expectedPrice <= 0) return 0
  return Math.abs((executionPrice - expectedPrice) / expectedPrice) * 100
}


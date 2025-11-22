// WebSocket Publisher - Publishes market data updates to subscribers
// Binance-style real-time data publishing

import { wsManager } from './websocket'
import type { MarketStats24h } from '@/types/market'
import type { Order, TradeExecution } from '@/types/exchange'
import type { Kline } from '@/types/market'
import type { WSMessage } from './websocket'

/**
 * WebSocket Publisher
 * Handles publishing market data updates to subscribed clients
 */
export class WSPublisher {
  /**
   * Publish ticker update (24h stats)
   */
  static publishTicker(symbol: string, stats: MarketStats24h): void {
    const topic: any = `market.ticker.${symbol}`
    const message: WSMessage = {
      type: 'ticker',
      topic,
      symbol,
      data: {
        symbol: stats.market_symbol,
        lastPrice: stats.last_price,
        priceChangePct: stats.price_change_pct,
        priceChangeAbs: stats.price_change_abs,
        high24h: stats.high_24h,
        low24h: stats.low_24h,
        volume24h: stats.volume_24h_quote,
        trades24h: stats.trades_24h,
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish orderbook snapshot
   */
  static publishOrderbookSnapshot(
    symbol: string,
    bids: Array<{ price: number; amount: number }>,
    asks: Array<{ price: number; amount: number }>,
    version: number
  ): void {
    const topic: any = `market.orderbook.${symbol}`
    const message: WSMessage = {
      type: 'orderbook_snapshot',
      topic,
      symbol,
      version,
      data: {
        bids: bids.map((b) => [b.price, b.amount]),
        asks: asks.map((a) => [a.price, a.amount]),
        version,
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish orderbook incremental update
   */
  static publishOrderbookUpdate(
    symbol: string,
    bids: Array<[number, number]>, // [price, amount]
    asks: Array<[number, number]>, // [price, amount]
    version: number
  ): void {
    const topic: any = `market.orderbook.${symbol}`
    const message: WSMessage = {
      type: 'orderbook_update',
      topic,
      symbol,
      version,
      data: {
        bids, // Array of [price, amount] tuples
        asks, // Array of [price, amount] tuples
        version,
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish trade execution
   */
  static publishTrade(symbol: string, trade: TradeExecution | { price: number; quantity: number; side: 'buy' | 'sell'; executed_at: Date }): void {
    const topic: any = `market.trades.${symbol}`
    const message: WSMessage = {
      type: 'trade',
      topic,
      symbol,
      data: {
        id: 'id' in trade ? trade.id : undefined,
        price: trade.price,
        quantity: trade.quantity,
        side: trade.side,
        executedAt: trade.executed_at.toISOString(),
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish kline (candle) update
   */
  static publishKline(symbol: string, interval: string, kline: Kline): void {
    const topic: any = `market.kline.${symbol}.${interval}`
    const message: WSMessage = {
      type: 'kline',
      topic,
      symbol,
      data: {
        symbol,
        interval,
        open: kline.o,
        high: kline.h,
        low: kline.l,
        close: kline.c,
        volume: kline.volume_base,
        volumeQuote: kline.volume_quote,
        timestamp: kline.t,
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish order update (user-specific)
   */
  static publishOrderUpdate(userId: string, order: Order): void {
    const topic: any = `user.orders.${userId}`
    const message: WSMessage = {
      type: 'order_update',
      topic,
      userId,
      data: {
        orderId: order.id,
        marketSymbol: order.market_symbol,
        side: order.side,
        type: order.type,
        status: order.status,
        price: order.price,
        quantity: order.quantity,
        filledQuantity: order.filled_quantity,
        remainingQuantity: order.quantity - order.filled_quantity,
        createdAt: order.created_at.toISOString(),
        updatedAt: order.updated_at.toISOString(),
      },
    }

    wsManager.sendToUser(userId, message)
  }

  /**
   * Publish user trade (user-specific)
   */
  static publishUserTrade(userId: string, trade: TradeExecution, fee: number = 0): void {
    const topic: any = `user.trades.${userId}`
    const message: WSMessage = {
      type: 'my_trade',
      topic,
      userId,
      data: {
        tradeId: trade.id,
        orderId: trade.taker_order_id,
        marketSymbol: trade.market_symbol,
        price: trade.price,
        quantity: trade.quantity,
        side: trade.side,
        fee,
        executedAt: trade.executed_at.toISOString(),
      },
    }

    wsManager.sendToUser(userId, message)
  }

  /**
   * Publish market halt notification
   */
  static publishMarketHalt(symbol: string, reason: string): void {
    const topic: any = `market.ticker.${symbol}`
    const message: WSMessage = {
      type: 'market_halt',
      topic,
      symbol,
      data: {
        symbol,
        reason,
        halted: true,
        haltedAt: new Date().toISOString(),
      },
    }

    wsManager.broadcast(topic, message)
  }

  /**
   * Publish market resume notification
   */
  static publishMarketResume(symbol: string): void {
    const topic: any = `market.ticker.${symbol}`
    const message: WSMessage = {
      type: 'market_halt',
      topic,
      symbol,
      data: {
        symbol,
        reason: 'Market resumed',
        halted: false,
        resumedAt: new Date().toISOString(),
      },
    }

    wsManager.broadcast(topic, message)
  }
}


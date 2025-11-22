// Audit Logger for Matching Engine & Admin Actions
// Logs all critical operations for compliance and debugging

import { writeFile, appendFile } from 'fs/promises'
import { join } from 'path'

/**
 * Audit Event Types
 */
export type AuditEventType =
  | 'trade'
  | 'order_placed'
  | 'order_canceled'
  | 'order_filled'
  | 'order_partially_filled'
  | 'stop_triggered'
  | 'oco_triggered'
  | 'market_halted'
  | 'market_resumed'
  | 'admin_action'

/**
 * Audit Log Entry
 */
export interface AuditLogEntry {
  timestamp: string
  eventType: AuditEventType
  marketSymbol?: string
  orderId?: string
  userId?: string
  takerId?: string
  makerId?: string
  price?: number
  quantity?: number
  side?: 'buy' | 'sell'
  orderType?: string
  oldStatus?: string
  newStatus?: string
  reason?: string
  metadata?: Record<string, any>
}

/**
 * Audit Logger
 * Writes audit logs to append-only files
 */
class AuditLogger {
  private logDir: string
  private currentLogFile: string | null = null
  private logBuffer: AuditLogEntry[] = []
  private flushInterval: NodeJS.Timeout | null = null

  constructor(logDir: string = join(process.cwd(), 'logs')) {
    this.logDir = logDir
    this.init()
  }

  /**
   * Initialize logger (create log directory if needed)
   */
  private async init(): Promise<void> {
    try {
      // In production, ensure log directory exists
      // For now, we'll just set up the current log file name
      const today = new Date().toISOString().split('T')[0]
      this.currentLogFile = join(this.logDir, `audit-${today}.log`)

      // Flush buffer every 5 seconds
      this.flushInterval = setInterval(() => {
        this.flush()
      }, 5000)
    } catch (error) {
      console.error('Error initializing audit logger:', error)
    }
  }

  /**
   * Log an audit event
   */
  async log(entry: AuditLogEntry): Promise<void> {
    const logEntry = {
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString(),
    }

    // Add to buffer
    this.logBuffer.push(logEntry)

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('[AUDIT]', logEntry)
    }

    // Auto-flush if buffer is large
    if (this.logBuffer.length >= 100) {
      await this.flush()
    }
  }

  /**
   * Flush log buffer to file
   */
  async flush(): Promise<void> {
    if (this.logBuffer.length === 0) {
      return
    }

    if (!this.currentLogFile) {
      // In browser/demo mode, just log to console
      for (const entry of this.logBuffer) {
        console.log('[AUDIT]', JSON.stringify(entry))
      }
      this.logBuffer = []
      return
    }

    try {
      // Append entries to log file
      const lines = this.logBuffer.map((entry) => JSON.stringify(entry)).join('\n') + '\n'
      await appendFile(this.currentLogFile, lines, 'utf-8')
      this.logBuffer = []
    } catch (error) {
      console.error('Error flushing audit logs:', error)
    }
  }

  /**
   * Log trade execution
   */
  async logTrade(trade: {
    id: string
    marketSymbol: string
    price: number
    quantity: number
    side: 'buy' | 'sell'
    takerId: string
    makerId: string
    takerOrderId: string
    makerOrderId: string
  }): Promise<void> {
    await this.log({
      eventType: 'trade',
      marketSymbol: trade.marketSymbol,
      orderId: trade.takerOrderId,
      takerId: trade.takerId,
      makerId: trade.makerId,
      price: trade.price,
      quantity: trade.quantity,
      side: trade.side,
      metadata: {
        tradeId: trade.id,
        makerOrderId: trade.makerOrderId,
      },
    })
  }

  /**
   * Log order placement
   */
  async logOrderPlaced(order: {
    id: string
    marketSymbol: string
    userId: string
    side: 'buy' | 'sell'
    type: string
    price?: number
    quantity: number
  }): Promise<void> {
    await this.log({
      eventType: 'order_placed',
      marketSymbol: order.marketSymbol,
      orderId: order.id,
      userId: order.userId,
      price: order.price,
      quantity: order.quantity,
      side: order.side,
      orderType: order.type,
    })
  }

  /**
   * Log order status change
   */
  async logOrderStatusChange(order: {
    id: string
    marketSymbol: string
    userId: string
    oldStatus: string
    newStatus: string
    filledQuantity: number
    quantity: number
  }): Promise<void> {
    await this.log({
      eventType: order.newStatus === 'filled' ? 'order_filled' : 'order_partially_filled',
      marketSymbol: order.marketSymbol,
      orderId: order.id,
      userId: order.userId,
      oldStatus: order.oldStatus,
      newStatus: order.newStatus,
      quantity: order.quantity,
      metadata: {
        filledQuantity: order.filledQuantity,
      },
    })
  }

  /**
   * Log order cancellation
   */
  async logOrderCanceled(order: {
    id: string
    marketSymbol: string
    userId: string
    filledQuantity: number
    quantity: number
  }): Promise<void> {
    await this.log({
      eventType: 'order_canceled',
      marketSymbol: order.marketSymbol,
      orderId: order.id,
      userId: order.userId,
      quantity: order.quantity,
      metadata: {
        filledQuantity: order.filledQuantity,
      },
    })
  }

  /**
   * Log stop order trigger
   */
  async logStopTriggered(stopOrder: {
    id: string
    marketSymbol: string
    userId: string
    orderType: string
    quantity: number
    triggerPrice: number
  }): Promise<void> {
    await this.log({
      eventType: 'stop_triggered',
      marketSymbol: stopOrder.marketSymbol,
      userId: stopOrder.userId,
      orderType: stopOrder.orderType,
      quantity: stopOrder.quantity,
      price: stopOrder.triggerPrice,
    })
  }

  /**
   * Log OCO trigger
   */
  async logOCOTriggered(ocoOrder: {
    id: string
    marketSymbol: string
    userId: string
    leg: 'profit' | 'stop'
  }): Promise<void> {
    await this.log({
      eventType: 'oco_triggered',
      marketSymbol: ocoOrder.marketSymbol,
      userId: ocoOrder.userId,
      metadata: {
        leg: ocoOrder.leg,
      },
    })
  }

  /**
   * Log market halt
   */
  async logMarketHalt(marketSymbol: string, reason: string): Promise<void> {
    await this.log({
      eventType: 'market_halted',
      marketSymbol,
      reason,
    })
  }

  /**
   * Log market resume
   */
  async logMarketResume(marketSymbol: string): Promise<void> {
    await this.log({
      eventType: 'market_resumed',
      marketSymbol,
    })
  }

  /**
   * Close logger
   */
  async close(): Promise<void> {
    if (this.flushInterval) {
      clearInterval(this.flushInterval)
    }
    await this.flush()
  }
}

// Singleton instance
export const auditLogger = new AuditLogger()

// Flush on exit
process.on('SIGTERM', async () => {
  await auditLogger.close()
})

process.on('SIGINT', async () => {
  await auditLogger.close()
})


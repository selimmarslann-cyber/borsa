// WebSocket Server for Real-time Market Data
// Binance-style WebSocket feed for market data, orderbook, trades, and user updates

import { WebSocketServer, WebSocket } from 'ws'
import type { MarketStats24h } from '@/types/market'
import type { Order, TradeExecution } from '@/types/exchange'
import type { StopOrder } from '@/types/stop-order'

/**
 * WebSocket Message Types
 */
export type WSMessageType =
  | 'subscribe'
  | 'unsubscribe'
  | 'pong'
  | 'ticker'
  | 'orderbook_snapshot'
  | 'orderbook_update'
  | 'trade'
  | 'kline'
  | 'order_update'
  | 'my_trade'
  | 'market_halt'
  | 'error'

export interface WSMessage {
  type: WSMessageType
  topic?: string
  symbol?: string
  userId?: string
  data?: any
  version?: number
  error?: string
}

/**
 * Subscription Topics
 */
export type Topic = 
  | `market.ticker.${string}`           // e.g., "market.ticker.NOP/USDT"
  | `market.orderbook.${string}`        // e.g., "market.orderbook.NOP/USDT"
  | `market.trades.${string}`           // e.g., "market.trades.NOP/USDT"
  | `market.kline.${string}.${string}`  // e.g., "market.kline.NOP/USDT.1m"
  | `user.orders.${string}`             // e.g., "user.orders.user-123"
  | `user.trades.${string}`             // e.g., "user.trades.user-123"

/**
 * WebSocket Connection Manager
 */
class WSConnectionManager {
  private wss: WebSocketServer | null = null
  private connections = new Map<WebSocket, {
    userId?: string
    topics: Set<Topic>
    lastPing: number
  }>()
  private pingInterval: NodeJS.Timeout | null = null

  /**
   * Initialize WebSocket server
   */
  init(server?: any, port: number = 3001): void {
    if (this.wss) {
      return // Already initialized
    }

    if (server) {
      // Use existing HTTP server
      this.wss = new WebSocketServer({ server, path: '/ws' })
    } else {
      // Standalone WebSocket server
      this.wss = new WebSocketServer({ port, path: '/ws' })
    }

    this.wss.on('connection', (ws: WebSocket, req) => {
      this.handleConnection(ws, req)
    })

    // Ping/pong heartbeat (30s)
    this.pingInterval = setInterval(() => {
      this.pingConnections()
    }, 30000)

    console.log(`✅ WebSocket server started on ${server ? 'existing server' : `port ${port}`}`)
  }

  /**
   * Handle new WebSocket connection
   */
  private handleConnection(ws: WebSocket, req: any): void {
    console.log('New WebSocket connection')

    // Initialize connection state
    this.connections.set(ws, {
      topics: new Set(),
      lastPing: Date.now(),
    })

    // Handle messages
    ws.on('message', (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString())
        this.handleMessage(ws, message)
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
        this.sendError(ws, 'Invalid message format')
      }
    })

    // Handle close
    ws.on('close', () => {
      this.connections.delete(ws)
      console.log('WebSocket connection closed')
    })

    // Handle errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error)
      this.connections.delete(ws)
    })

    // Send welcome message
    this.send(ws, {
      type: 'pong',
      data: { message: 'Connected to AntiCEX WebSocket server' },
    })
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(ws: WebSocket, message: WSMessage): void {
    const conn = this.connections.get(ws)
    if (!conn) {
      return
    }

    switch (message.type) {
      case 'subscribe':
        if (message.topic) {
          this.subscribe(ws, message.topic as Topic, message.userId)
        }
        break

      case 'unsubscribe':
        if (message.topic) {
          this.unsubscribe(ws, message.topic as Topic)
        }
        break

      case 'pong':
        // Pong response to ping
        conn.lastPing = Date.now()
        break

      default:
        this.sendError(ws, `Unknown message type: ${message.type}`)
    }
  }

  /**
   * Subscribe to a topic
   */
  private subscribe(ws: WebSocket, topic: Topic, userId?: string): void {
    const conn = this.connections.get(ws)
    if (!conn) {
      return
    }

    // Validate topic
    if (!this.isValidTopic(topic)) {
      this.sendError(ws, `Invalid topic: ${topic}`)
      return
    }

    // Check user authorization for user-specific topics
    if (topic.startsWith('user.')) {
      const topicUserId = topic.split('.')[2]
      if (!userId || userId !== topicUserId) {
        this.sendError(ws, 'Unauthorized: Cannot subscribe to other user\'s topics')
        return
      }
      conn.userId = userId
    }

    // Add subscription
    conn.topics.add(topic)
    console.log(`Subscription added: ${topic} for user ${userId || 'anonymous'}`)

    // Send confirmation
    this.send(ws, {
      type: 'subscribe',
      topic,
      data: { subscribed: true },
    })

    // Send initial snapshot if applicable
    this.sendSnapshot(ws, topic)
  }

  /**
   * Unsubscribe from a topic
   */
  private unsubscribe(ws: WebSocket, topic: Topic): void {
    const conn = this.connections.get(ws)
    if (!conn) {
      return
    }

    conn.topics.delete(topic)
    console.log(`Unsubscribed: ${topic}`)

    this.send(ws, {
      type: 'unsubscribe',
      topic,
      data: { unsubscribed: true },
    })
  }

  /**
   * Send snapshot for a topic (initial data)
   */
  private sendSnapshot(ws: WebSocket, topic: Topic): void {
    // Implement snapshot sending based on topic type
    // This will be called by publisher when needed
  }

  /**
   * Validate topic format
   */
  private isValidTopic(topic: string): boolean {
    return (
      topic.startsWith('market.ticker.') ||
      topic.startsWith('market.orderbook.') ||
      topic.startsWith('market.trades.') ||
      topic.startsWith('market.kline.') ||
      topic.startsWith('user.orders.') ||
      topic.startsWith('user.trades.')
    )
  }

  /**
   * Broadcast message to all subscribers of a topic
   */
  broadcast(topic: Topic, message: WSMessage): void {
    let count = 0
    for (const [ws, conn] of this.connections.entries()) {
      if (conn.topics.has(topic) && ws.readyState === WebSocket.OPEN) {
        this.send(ws, message)
        count++
      }
    }
    if (count > 0) {
      // console.log(`Broadcasted to ${count} subscribers: ${topic}`)
    }
  }

  /**
   * Send message to specific user
   */
  sendToUser(userId: string, message: WSMessage): void {
    for (const [ws, conn] of this.connections.entries()) {
      if (conn.userId === userId && ws.readyState === WebSocket.OPEN) {
        this.send(ws, message)
      }
    }
  }

  /**
   * Send message to WebSocket connection
   */
  private send(ws: WebSocket, message: WSMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(message))
      } catch (error) {
        console.error('Error sending WebSocket message:', error)
      }
    }
  }

  /**
   * Send error message
   */
  private sendError(ws: WebSocket, error: string): void {
    this.send(ws, {
      type: 'error',
      error,
    })
  }

  /**
   * Ping all connections
   */
  private pingConnections(): void {
    const now = Date.now()
    const pingMessage = JSON.stringify({ type: 'ping' })

    for (const [ws, conn] of this.connections.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        // Check if connection is alive (last ping > 60s ago)
        if (now - conn.lastPing > 60000) {
          console.log('Closing stale connection')
          ws.close()
          this.connections.delete(ws)
          continue
        }

        // Send ping
        try {
          ws.ping()
        } catch (error) {
          console.error('Error pinging connection:', error)
          this.connections.delete(ws)
        }
      } else {
        // Remove closed connections
        this.connections.delete(ws)
      }
    }
  }

  /**
   * Get connection count
   */
  getConnectionCount(): number {
    return this.connections.size
  }

  /**
   * Close WebSocket server
   */
  close(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
    }

    if (this.wss) {
      this.wss.close()
      this.wss = null
    }

    this.connections.clear()
  }
}

// Singleton instance
export const wsManager = new WSConnectionManager()


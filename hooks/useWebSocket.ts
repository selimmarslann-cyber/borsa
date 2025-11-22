// React Hook for WebSocket Connection
// Binance-style WebSocket client for real-time market data

'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { WSMessageType } from '@/lib/server/websocket'

export interface WSMessage {
  type: WSMessageType
  topic?: string
  symbol?: string
  userId?: string
  data?: any
  version?: number
  error?: string
}

export type Topic = 
  | `market.ticker.${string}`
  | `market.orderbook.${string}`
  | `market.trades.${string}`
  | `market.kline.${string}.${string}`
  | `user.orders.${string}`
  | `user.trades.${string}`

interface UseWebSocketOptions {
  url?: string
  autoConnect?: boolean
  reconnectInterval?: number
  maxReconnectAttempts?: number
}

/**
 * WebSocket Hook for React Components
 * Provides real-time market data via WebSocket
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    url = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws',
    autoConnect = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
  } = options

  const wsRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const subscribersRef = useRef<Set<Topic>>(new Set())

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return // Already connected
    }

    try {
      const ws = new WebSocket(url)

      ws.onopen = () => {
        console.log('✅ WebSocket connected')
        setConnected(true)
        setError(null)
        reconnectAttemptsRef.current = 0

        // Resubscribe to all topics
        for (const topic of subscribersRef.current) {
          ws.send(JSON.stringify({
            type: 'subscribe',
            topic,
          }))
        }
      }

      ws.onclose = () => {
        console.log('❌ WebSocket disconnected')
        setConnected(false)
        wsRef.current = null

        // Auto-reconnect
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++
          console.log(`Reconnecting... (${reconnectAttemptsRef.current}/${maxReconnectAttempts})`)
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        } else {
          setError('Failed to reconnect after multiple attempts')
        }
      }

      ws.onerror = (err) => {
        console.error('WebSocket error:', err)
        setError('WebSocket connection error')
      }

      ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data)
          handleMessage(message)
        } catch (err) {
          console.error('Error parsing WebSocket message:', err)
        }
      }

      wsRef.current = ws
    } catch (err) {
      console.error('Error creating WebSocket:', err)
      setError('Failed to create WebSocket connection')
    }
  }, [url, reconnectInterval, maxReconnectAttempts])

  // Message handler (will be set by component)
  const messageHandlersRef = useRef<Map<WSMessageType, (message: WSMessage) => void>>(new Map())

  const handleMessage = useCallback((message: WSMessage) => {
    const handler = messageHandlersRef.current.get(message.type)
    if (handler) {
      handler(message)
    }
  }, [])

  // Subscribe to topic
  const subscribe = useCallback((topic: Topic, handler?: (message: WSMessage) => void) => {
    subscribersRef.current.add(topic)

    if (handler && topic) {
      // Extract message type from topic
      const messageType = topic.split('.')[1] as WSMessageType // e.g., "ticker", "orderbook", etc.
      if (messageType) {
        messageHandlersRef.current.set(messageType, handler)
      }
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'subscribe',
        topic,
      }))
    }
  }, [])

  // Unsubscribe from topic
  const unsubscribe = useCallback((topic: Topic) => {
    subscribersRef.current.delete(topic)

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'unsubscribe',
        topic,
      }))
    }
  }, [])

  // Send message
  const send = useCallback((message: Partial<WSMessage>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    }
  }, [])

  // Disconnect
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }

    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    setConnected(false)
  }, [])

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [autoConnect, connect, disconnect])

  return {
    connected,
    error,
    subscribe,
    unsubscribe,
    send,
    connect,
    disconnect,
  }
}


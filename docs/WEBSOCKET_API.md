# AntiCEX - WebSocket API Documentation

**Real-time Market Data Feed**  
**Last Updated:** 2024

---

## Overview

AntiCEX provides a WebSocket API for real-time market data updates. This enables Binance-style live orderbook updates, trade streams, ticker updates, and user-specific order/trade notifications.

**WebSocket URL:** `ws://localhost:3001/ws` (or `wss://your-domain.com/ws` in production)

---

## 1. Connection

### Establishing Connection

```javascript
const ws = new WebSocket('ws://localhost:3001/ws')

ws.onopen = () => {
  console.log('Connected to AntiCEX WebSocket server')
}

ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  console.log('Received:', message)
}

ws.onerror = (error) => {
  console.error('WebSocket error:', error)
}

ws.onclose = () => {
  console.log('Connection closed')
}
```

### Authentication

For user-specific topics, include `userId` in subscribe message:

```javascript
ws.send(JSON.stringify({
  type: 'subscribe',
  topic: 'user.orders.user-123',
  userId: 'user-123'
}))
```

### Heartbeat (Ping/Pong)

Server sends ping every 30 seconds. Client should respond with pong:

```javascript
ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  
  if (message.type === 'ping') {
    ws.send(JSON.stringify({ type: 'pong' }))
  }
}
```

---

## 2. Topics & Subscriptions

### Available Topics

| Topic Pattern | Description | Example |
|--------------|-------------|---------|
| `market.ticker.{symbol}` | 24h market statistics | `market.ticker.NOP/USDT` |
| `market.orderbook.{symbol}` | Orderbook updates | `market.orderbook.NOP/USDT` |
| `market.trades.{symbol}` | Recent trades stream | `market.trades.NOP/USDT` |
| `market.kline.{symbol}.{interval}` | OHLC/Kline updates | `market.kline.NOP/USDT.1m` |
| `user.orders.{userId}` | User's order updates | `user.orders.user-123` |
| `user.trades.{userId}` | User's trade executions | `user.trades.user-123` |

### Subscribe

```javascript
ws.send(JSON.stringify({
  type: 'subscribe',
  topic: 'market.ticker.NOP/USDT'
}))
```

**Response:**
```json
{
  "type": "subscribe",
  "topic": "market.ticker.NOP/USDT",
  "data": {
    "subscribed": true
  }
}
```

### Unsubscribe

```javascript
ws.send(JSON.stringify({
  type: 'unsubscribe',
  topic: 'market.ticker.NOP/USDT'
}))
```

**Response:**
```json
{
  "type": "unsubscribe",
  "topic": "market.ticker.NOP/USDT",
  "data": {
    "unsubscribed": true
  }
}
```

---

## 3. Message Types

### 3.1 Ticker Update

**Topic:** `market.ticker.{symbol}`

**Message:**
```json
{
  "type": "ticker",
  "topic": "market.ticker.NOP/USDT",
  "symbol": "NOP/USDT",
  "data": {
    "symbol": "NOP/USDT",
    "lastPrice": 0.5234,
    "priceChangePct": 5.67,
    "priceChangeAbs": 0.0281,
    "high24h": 0.5400,
    "low24h": 0.4953,
    "volume24h": 1234567.89,
    "trades24h": 1523
  }
}
```

**Update Frequency:** ~1 second (when stats recompute)

---

### 3.2 Orderbook Snapshot

**Topic:** `market.orderbook.{symbol}`

**Initial Snapshot (on subscribe):**
```json
{
  "type": "orderbook_snapshot",
  "topic": "market.orderbook.NOP/USDT",
  "symbol": "NOP/USDT",
  "version": 12345,
  "data": {
    "bids": [[0.5230, 100.5], [0.5229, 50.2], ...],
    "asks": [[0.5231, 75.3], [0.5232, 120.8], ...],
    "version": 12345
  }
}
```

**Format:** `bids` and `asks` are arrays of `[price, amount]` tuples.

---

### 3.3 Orderbook Update (Incremental)

**Topic:** `market.orderbook.{symbol}`

**Message:**
```json
{
  "type": "orderbook_update",
  "topic": "market.orderbook.NOP/USDT",
  "symbol": "NOP/USDT",
  "version": 12346,
  "data": {
    "bids": [[0.5230, 95.2], [0.5228, 0]],  // [price, amount] - amount 0 means remove
    "asks": [[0.5231, 80.1]],
    "version": 12346
  }
}
```

**Update Logic:**
- If `amount > 0`: Update/add price level
- If `amount = 0`: Remove price level
- Apply updates in order
- If `version` doesn't match expected, request new snapshot

**Update Frequency:** ~50ms (debounced, only when orderbook changes)

---

### 3.4 Trade Update

**Topic:** `market.trades.{symbol}`

**Message:**
```json
{
  "type": "trade",
  "topic": "market.trades.NOP/USDT",
  "symbol": "NOP/USDT",
  "data": {
    "id": "trade-abc123",
    "price": 0.5234,
    "quantity": 10.5,
    "side": "buy",
    "executedAt": "2024-01-15T10:30:45.123Z"
  }
}
```

**Update Frequency:** Real-time (immediately after trade execution)

---

### 3.5 Kline (Candle) Update

**Topic:** `market.kline.{symbol}.{interval}`

**Message:**
```json
{
  "type": "kline",
  "topic": "market.kline.NOP/USDT.1m",
  "symbol": "NOP/USDT",
  "data": {
    "symbol": "NOP/USDT",
    "interval": "1m",
    "open": 0.5200,
    "high": 0.5250,
    "low": 0.5195,
    "close": 0.5234,
    "volume": 1000.5,
    "volumeQuote": 523.45,
    "timestamp": 1705319445
  }
}
```

**Update Frequency:** When candle closes (at interval boundary)

**Supported Intervals:** `1m`, `5m`, `15m`, `1h`, `4h`, `1d`

---

### 3.6 Order Update (User-Specific)

**Topic:** `user.orders.{userId}`

**Message:**
```json
{
  "type": "order_update",
  "topic": "user.orders.user-123",
  "userId": "user-123",
  "data": {
    "orderId": "order-xyz789",
    "marketSymbol": "NOP/USDT",
    "side": "buy",
    "type": "limit",
    "status": "partially_filled",
    "price": 0.5200,
    "quantity": 100,
    "filledQuantity": 45.5,
    "remainingQuantity": 54.5,
    "createdAt": "2024-01-15T10:25:00.000Z",
    "updatedAt": "2024-01-15T10:30:45.000Z"
  }
}
```

**Update Frequency:** Real-time (when order status changes)

---

### 3.7 User Trade (User-Specific)

**Topic:** `user.trades.{userId}`

**Message:**
```json
{
  "type": "my_trade",
  "topic": "user.trades.user-123",
  "userId": "user-123",
  "data": {
    "tradeId": "trade-abc123",
    "orderId": "order-xyz789",
    "marketSymbol": "NOP/USDT",
    "price": 0.5234,
    "quantity": 45.5,
    "side": "buy",
    "fee": 0.0234,
    "executedAt": "2024-01-15T10:30:45.123Z"
  }
}
```

**Update Frequency:** Real-time (immediately after trade execution)

---

### 3.8 Market Halt Notification

**Topic:** `market.ticker.{symbol}` (broadcast to all subscribers)

**Message:**
```json
{
  "type": "market_halt",
  "topic": "market.ticker.NOP/USDT",
  "symbol": "NOP/USDT",
  "data": {
    "symbol": "NOP/USDT",
    "reason": "Price drift: 12.5% in last 3 seconds",
    "halted": true,
    "haltedAt": "2024-01-15T10:35:00.000Z"
  }
}
```

**Resume Message:**
```json
{
  "type": "market_halt",
  "topic": "market.ticker.NOP/USDT",
  "symbol": "NOP/USDT",
  "data": {
    "symbol": "NOP/USDT",
    "reason": "Market resumed",
    "halted": false,
    "resumedAt": "2024-01-15T10:40:00.000Z"
  }
}
```

---

### 3.9 Error Message

**Message:**
```json
{
  "type": "error",
  "error": "Invalid topic: invalid.topic"
}
```

---

## 4. Orderbook Delta System

### How It Works

1. **Subscribe:** Client subscribes to `market.orderbook.{symbol}`
2. **Snapshot:** Server sends initial orderbook snapshot with `version`
3. **Updates:** Server sends incremental updates with new `version`
4. **Client Logic:**
   - If `version` matches expected → apply delta
   - If `version` doesn't match → request new snapshot

### Example Client Implementation

```javascript
let orderbookVersion = null
let orderbook = { bids: new Map(), asks: new Map() }

ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  
  if (message.type === 'orderbook_snapshot') {
    // Apply snapshot
    orderbook.bids.clear()
    orderbook.asks.clear()
    
    for (const [price, amount] of message.data.bids) {
      orderbook.bids.set(price, amount)
    }
    
    for (const [price, amount] of message.data.asks) {
      orderbook.asks.set(price, amount)
    }
    
    orderbookVersion = message.version
  }
  
  if (message.type === 'orderbook_update') {
    // Check version
    if (orderbookVersion !== null && message.version !== orderbookVersion + 1) {
      // Version mismatch - request new snapshot
      requestSnapshot()
      return
    }
    
    // Apply delta
    for (const [price, amount] of message.data.bids) {
      if (amount <= 0) {
        orderbook.bids.delete(price)
      } else {
        orderbook.bids.set(price, amount)
      }
    }
    
    for (const [price, amount] of message.data.asks) {
      if (amount <= 0) {
        orderbook.asks.delete(price)
      } else {
        orderbook.asks.set(price, amount)
      }
    }
    
    orderbookVersion = message.version
  }
}

function requestSnapshot() {
  // Request snapshot via REST API or WebSocket
  fetch(`/api/markets/NOP-USDT/orderbook?snapshot=true`)
}
```

---

## 5. Best Practices

### 5.1 Reconnection

- Implement exponential backoff for reconnection
- Resubscribe to all topics after reconnection
- Request new snapshots if version mismatch

### 5.2 Rate Limiting

- Server enforces rate limits:
  - Max 5 WebSocket connections per IP per minute
  - Max 100 subscriptions per connection

### 5.3 Error Handling

- Always check `message.type === 'error'`
- Handle version mismatches in orderbook updates
- Implement fallback to REST API if WebSocket fails

### 5.4 Performance

- Use debouncing for UI updates (don't update UI on every message)
- Cache snapshots locally
- Only subscribe to topics you need

---

## 6. Example: Full Implementation

```javascript
class AntiCEXWebSocket {
  constructor(url = 'ws://localhost:3001/ws') {
    this.url = url
    this.ws = null
    this.subscriptions = new Set()
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
  }

  connect() {
    this.ws = new WebSocket(this.url)

    this.ws.onopen = () => {
      console.log('✅ Connected')
      this.reconnectAttempts = 0
      // Resubscribe to all topics
      for (const topic of this.subscriptions) {
        this.subscribe(topic)
      }
    }

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      this.handleMessage(message)
    }

    this.ws.onclose = () => {
      console.log('❌ Disconnected')
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        setTimeout(() => this.connect(), 3000 * this.reconnectAttempts)
      }
    }

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  subscribe(topic) {
    this.subscriptions.add(topic)
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'subscribe', topic }))
    }
  }

  unsubscribe(topic) {
    this.subscriptions.delete(topic)
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'unsubscribe', topic }))
    }
  }

  handleMessage(message) {
    // Override in subclass
    console.log('Received:', message)
  }
}

// Usage
const ws = new AntiCEXWebSocket()
ws.connect()
ws.subscribe('market.ticker.NOP/USDT')
ws.subscribe('market.orderbook.NOP/USDT')
```

---

## Resources

- **WebSocket Server:** `lib/server/websocket.ts`
- **Publisher:** `lib/server/websocket-publisher.ts`
- **Orderbook Engine:** `lib/server/orderbook-engine.ts`
- **React Hook:** `hooks/useWebSocket.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


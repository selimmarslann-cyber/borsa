# AntiCEX - Order System Documentation

**Spot Order Engine with Limit, Market, Stop-Limit, OCO, and Trailing Stop Orders**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda spot order sisteminin nasıl çalıştığını, order modellerinin yapısını, matching engine'in algoritmasını ve order placement/cancel işlemlerini açıklar.

**Önemli Not:** Exchange asla kendi adına order oluşturmaz. Matching engine sadece kullanıcı emirlerini eşleştirir (user-to-user matching).

---

## 1. Order Model

### Location
`types/exchange.ts`

### Interface: `Order`

```typescript
interface Order {
  id: string                    // Unique order ID (UUID recommended)
  market_id: string             // Reference to Market.id
  market_symbol: string         // Market symbol (denormalized for performance)
  user_id: string               // Reference to User.id
  type: 'limit' | 'market' | 'stop_limit' | 'oco_leg'  // Order type
  side: 'buy' | 'sell'          // Order side
  price?: number                // Limit price (required for limit/stop_limit orders)
  quantity: number              // Original order quantity (base asset)
  filled_quantity: number       // Already filled quantity (default: 0)
  status: OrderStatus           // Order status
  time_in_force?: TimeInForce   // Time in force (default: 'GTC')
  parent_order_id?: string      // Parent order ID (for OCO legs and stop-limit orders)
  is_post_only?: boolean        // Post-only flag (maker order only, future use)
  created_at: Date              // Order creation timestamp
  updated_at: Date              // Last update timestamp
  executed_at?: Date            // Execution timestamp (if filled)
}
```

### Order Types

1. **Limit Order:**
   - `type: 'limit'`
   - `price` required
   - Matches only at specified price or better

2. **Market Order:**
   - `type: 'market'`
   - `price` is null/undefined
   - Matches immediately at best available price

3. **Stop-Limit Order:**
   - `type: 'stop_limit'`
   - Created from conditional order
   - `price` required (limit price after trigger)
   - Triggers when price reaches trigger price, then creates limit order

4. **OCO Leg Order:**
   - `type: 'oco_leg'`
   - Part of One Cancels Other order
   - `parent_order_id` links to OCO group
   - When one leg triggers, other leg is canceled

### Order Sides

1. **Buy Order (`side: 'buy'`):**
   - User wants to buy base asset with quote asset (USDT)
   - Matches with sell orders (asks)

2. **Sell Order (`side: 'sell'`):**
   - User wants to sell base asset for quote asset (USDT)
   - Matches with buy orders (bids)

---

## 2. Order Status

### Status Types

```typescript
type OrderStatus = 'open' | 'partially_filled' | 'filled' | 'canceled'
```

### Status Transitions

```
open → partially_filled → filled
  ↓
canceled
```

**Status Definitions:**

1. **`open`:**
   - Order is newly created and not yet matched
   - `filled_quantity = 0`
   - Available for matching

2. **`partially_filled`:**
   - Order has been partially matched
   - `filled_quantity > 0` and `filled_quantity < quantity`
   - Still available for matching

3. **`filled`:**
   - Order has been completely matched
   - `filled_quantity = quantity`
   - No longer available for matching
   - `executed_at` is set

4. **`canceled`:**
   - Order has been canceled by user or system
   - No longer available for matching
   - Remaining quantity: `quantity - filled_quantity`

### Allowed Transitions

- `open` → `partially_filled` (when first match occurs)
- `open` → `filled` (when fully matched in single execution)
- `open` → `canceled` (when user cancels)
- `partially_filled` → `filled` (when remaining quantity is matched)
- `partially_filled` → `canceled` (when user cancels remaining quantity)

---

## 3. Order Lifecycle

### Order Placement Flow

```
1. User submits order via POST /api/orders
   ↓
2. Validation (price, quantity, market status)
   ↓
3. Balance check (user has sufficient funds)
   ↓
4. Matching engine processes order
   ↓
5. Order is partially or fully matched
   ↓
6. Order status updated (open/partially_filled/filled)
   ↓
7. Trade executions recorded
   ↓
8. Response returned to user
```

### Order Matching Flow

```
1. New order arrives
   ↓
2. Find matching opposite-side orders
   ↓
3. Sort by price-time priority
   ↓
4. Execute trades until order is filled or no more matches
   ↓
5. Update order status and filled_quantity
   ↓
6. Record trade executions
```

---

## 4. Matching Engine

### Location
`lib/services/matchingEngine.ts`

### Core Principles

1. **Price-Time Priority:**
   - Orders sorted by price first, then time
   - Buy orders: highest price first, then earliest time
   - Sell orders: lowest price first, then earliest time

2. **No Self-Trading:**
   - Same user's orders do not match with each other
   - Prevents wash trading and manipulation

3. **Atomic Execution:**
   - All matching operations are atomic
   - Either all trades execute or none

4. **Exchange Neutral:**
   - Exchange never creates its own orders
   - Only matches user orders with other user orders

### Matching Algorithm

#### Buy Limit Order Matching

```typescript
// For buy limit order at price P:
// Match with sell orders where askPrice <= P
// Sort by: price ASC (lowest first), then createdAt ASC (earliest first)

const matchingSells = openSellOrders
  .filter(order => order.price <= newOrder.price)
  .sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price
    return a.created_at.getTime() - b.created_at.getTime()
  })
```

#### Sell Limit Order Matching

```typescript
// For sell limit order at price P:
// Match with buy orders where bidPrice >= P
// Sort by: price DESC (highest first), then createdAt ASC (earliest first)

const matchingBuys = openBuyOrders
  .filter(order => order.price >= newOrder.price)
  .sort((a, b) => {
    if (a.price !== b.price) return b.price - a.price
    return a.created_at.getTime() - b.created_at.getTime()
  })
```

#### Market Order Matching

```typescript
// Market buy order:
// Match with sell orders (no price limit)
// Sort by: price ASC (lowest first), then createdAt ASC

// Market sell order:
// Match with buy orders (no price limit)
// Sort by: price DESC (highest first), then createdAt ASC
```

### Execution Logic

```typescript
while (newOrder.filled_quantity < newOrder.quantity && matchingOrders.length > 0) {
  const oppositeOrder = matchingOrders[0]
  
  // Skip if same user (prevent self-trading)
  if (oppositeOrder.user_id === newOrder.user_id) {
    matchingOrders.shift()
    continue
  }
  
  // Calculate trade quantity
  const remainingQuantity = newOrder.quantity - newOrder.filled_quantity
  const oppositeRemainingQuantity = oppositeOrder.quantity - oppositeOrder.filled_quantity
  const tradeQuantity = Math.min(remainingQuantity, oppositeRemainingQuantity)
  
  // Execute price: opposite order's price (price-time priority)
  const executionPrice = oppositeOrder.price!
  
  // Create trade execution
  const trade = createTrade({
    market_id: newOrder.market_id,
    market_symbol: newOrder.market_symbol,
    price: executionPrice,
    quantity: tradeQuantity,
    side: newOrder.side,
    maker_order_id: oppositeOrder.id,
    taker_order_id: newOrder.id,
  })
  
  // Update filled quantities
  newOrder.filled_quantity += tradeQuantity
  oppositeOrder.filled_quantity += tradeQuantity
  
  // Update opposite order status
  if (oppositeOrder.filled_quantity >= oppositeOrder.quantity) {
    oppositeOrder.status = 'filled'
    oppositeOrder.executed_at = new Date()
  } else {
    oppositeOrder.status = 'partially_filled'
  }
  
  // Remove fully filled order from matching list
  if (oppositeOrder.status === 'filled') {
    matchingOrders.shift()
  }
}

// Update new order status
if (newOrder.filled_quantity >= newOrder.quantity) {
  newOrder.status = 'filled'
  newOrder.executed_at = new Date()
} else if (newOrder.filled_quantity > 0) {
  newOrder.status = 'partially_filled'
} else {
  newOrder.status = 'open'
}
```

---

## 5. Trade Execution

### Location
`types/exchange.ts`

### Interface: `TradeExecution`

```typescript
interface TradeExecution {
  id: string                    // Unique trade ID
  market_id: string
  market_symbol: string
  price: number                 // Execution price (maker's price)
  quantity: number              // Trade quantity (base asset)
  side: 'buy' | 'sell'          // Taker side
  maker_order_id: string        // Maker order ID (resting order)
  taker_order_id: string        // Taker order ID (new order)
  executed_at: Date             // Execution timestamp
}
```

### Maker vs Taker

- **Maker:** Resting order that was already in orderbook
- **Taker:** New order that matches with maker order
- **Execution Price:** Maker's limit price (price-time priority)

---

## 6. Order Placement API

### POST /api/orders

**Purpose:** Place a new spot order

**Request Body:**
```json
{
  "marketSymbol": "NOP/USDT",
  "side": "buy",
  "type": "limit",
  "price": 1.5,
  "quantity": 100
}
```

**Response:**
```json
{
  "order": {
    "id": "order-123",
    "market_symbol": "NOP/USDT",
    "side": "buy",
    "type": "limit",
    "price": 1.5,
    "quantity": 100,
    "filled_quantity": 50,
    "status": "partially_filled",
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:05Z"
  },
  "trades": [
    {
      "id": "trade-456",
      "price": 1.5,
      "quantity": 50,
      "executed_at": "2024-01-01T10:00:05Z"
    }
  ]
}
```

---

## 7. Order Cancel API

### POST /api/orders/[id]/cancel

**Purpose:** Cancel an open or partially filled order

**Response:**
```json
{
  "order": {
    "id": "order-123",
    "status": "canceled",
    "updated_at": "2024-01-01T10:05:00Z"
  }
}
```

**Rules:**
- Only user's own orders can be canceled
- Only `open` or `partially_filled` orders can be canceled
- `filled` or `canceled` orders cannot be canceled

---

## 8. Order Query APIs

### GET /api/orders/open

**Purpose:** Get user's open and partially filled orders

**Response:**
```json
{
  "orders": [
    {
      "id": "order-123",
      "market_symbol": "NOP/USDT",
      "side": "buy",
      "type": "limit",
      "price": 1.5,
      "quantity": 100,
      "filled_quantity": 50,
      "status": "partially_filled",
      "created_at": "2024-01-01T10:00:00Z"
    }
  ]
}
```

### GET /api/orders/history

**Purpose:** Get user's filled and canceled orders

**Query Parameters:**
- `limit` (optional): Maximum number of results (default: 50)
- `offset` (optional): Pagination offset

**Response:**
```json
{
  "orders": [
    {
      "id": "order-123",
      "market_symbol": "NOP/USDT",
      "side": "buy",
      "type": "limit",
      "price": 1.5,
      "quantity": 100,
      "filled_quantity": 100,
      "status": "filled",
      "created_at": "2024-01-01T10:00:00Z",
      "executed_at": "2024-01-01T10:05:00Z"
    }
  ],
  "count": 1
}
```

---

## 9. Best Practices

### Order Validation

1. **Price Validation:**
   - Limit orders must have valid price > 0
   - Price must respect market's price precision

2. **Quantity Validation:**
   - Quantity must be > 0
   - Quantity must respect market's min/max trade amount
   - Quantity must respect market's amount precision

3. **Balance Check:**
   - Buy orders: Check user has sufficient quote asset (USDT)
   - Sell orders: Check user has sufficient base asset

4. **Market Status:**
   - Order can only be placed if market is `active`

### Error Handling

1. **Insufficient Balance:**
   - Return clear error message
   - Include required vs available balance

2. **Invalid Price/Quantity:**
   - Return validation error with details
   - Include min/max limits

3. **Market Closed:**
   - Return market status error
   - Include market status and reason

---

## 10. Database Schema (Production)

### Orders Table

```sql
CREATE TABLE orders (
  id VARCHAR(255) PRIMARY KEY,
  market_id VARCHAR(255) NOT NULL,
  market_symbol VARCHAR(50) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('limit', 'market')),
  side VARCHAR(5) NOT NULL CHECK (side IN ('buy', 'sell')),
  price DECIMAL(20, 8), -- NULL for market orders
  quantity DECIMAL(20, 8) NOT NULL,
  filled_quantity DECIMAL(20, 8) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL CHECK (status IN ('open', 'partially_filled', 'filled', 'canceled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  executed_at TIMESTAMP,
  
  INDEX idx_market_status (market_symbol, status),
  INDEX idx_user_status (user_id, status),
  INDEX idx_created_at (created_at),
  INDEX idx_price_side (price, side) -- For orderbook queries
);

-- Composite index for matching queries
CREATE INDEX idx_matching_buys ON orders (market_symbol, side, price DESC, created_at ASC)
  WHERE side = 'buy' AND status IN ('open', 'partially_filled');

CREATE INDEX idx_matching_sells ON orders (market_symbol, side, price ASC, created_at ASC)
  WHERE side = 'sell' AND status IN ('open', 'partially_filled');
```

---

## Resources

- **Order Model:** `types/exchange.ts`
- **Matching Engine:** `lib/services/matchingEngine.ts`
- **Order API:** `app/api/orders/route.ts`
- **Database:** `lib/db.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


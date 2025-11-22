# AntiCEX - Matching Engine Documentation

**Spot Order Matching Engine with Price-Time Priority**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda spot order matching engine'inin nasıl çalıştığını, matching algoritmasını ve order execution mantığını açıklar.

**Temel Prensip:** Exchange asla kendi adına order oluşturmaz. Matching engine sadece kullanıcı emirlerini birbiriyle eşleştirir (user-to-user matching).

---

## 1. Matching Engine Principles

### Core Principles

1. **Price-Time Priority:**
   - Orders sorted by price first, then time (FIFO)
   - Ensures fair order execution

2. **No Self-Trading:**
   - Same user's orders do not match with each other
   - Prevents wash trading and manipulation

3. **Atomic Execution:**
   - All matching operations are atomic
   - Either all trades execute or none

4. **Exchange Neutral:**
   - Exchange never creates its own orders
   - Only matches user orders with other user orders
   - No market-making or proprietary trading

---

## 2. Matching Algorithm

### Location
`lib/services/matchingEngine.ts`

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

## 3. Price-Time Priority

### Buy Order Matching

**Buy Limit Order:**
- Matches with sell orders where `askPrice <= buyPrice`
- Sort by: **price ASC** (lowest first), then **createdAt ASC** (earliest first)
- Execution price: **maker's price** (price-time priority)

**Buy Market Order:**
- Matches with all sell orders (no price limit)
- Sort by: **price ASC** (lowest first), then **createdAt ASC**
- Execution price: **best ask price** available

### Sell Order Matching

**Sell Limit Order:**
- Matches with buy orders where `bidPrice >= sellPrice`
- Sort by: **price DESC** (highest first), then **createdAt ASC** (earliest first)
- Execution price: **maker's price** (price-time priority)

**Sell Market Order:**
- Matches with all buy orders (no price limit)
- Sort by: **price DESC** (highest first), then **createdAt ASC**
- Execution price: **best bid price** available

---

## 4. Order Execution

### Execution Logic

```typescript
while (newOrder.filled_quantity < newOrder.quantity && matchingOrders.length > 0) {
  const oppositeOrder = matchingOrders[0]
  
  // Skip self-trading (same user)
  if (oppositeOrder.user_id === newOrder.user_id) {
    matchingOrders.shift()
    continue
  }
  
  // Calculate trade quantity
  const remainingQuantity = newOrder.quantity - newOrder.filled_quantity
  const oppositeRemainingQuantity = oppositeOrder.quantity - oppositeOrder.filled_quantity
  const tradeQuantity = Math.min(remainingQuantity, oppositeRemainingQuantity)
  
  // Execution price: opposite order's price (price-time priority)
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

## 5. Maker vs Taker

### Definitions

- **Maker:** Resting order that was already in orderbook
- **Taker:** New order that matches with maker order
- **Execution Price:** Maker's limit price (price-time priority)

### Example

**Scenario:**
1. User A places buy limit order at $100 (Maker)
2. User B places sell limit order at $99 (Taker)
3. Orders match at $100 (Maker's price)

**Result:**
- Maker: User A (resting order)
- Taker: User B (new order)
- Execution Price: $100 (Maker's price)

---

## 6. Self-Trading Prevention

### Logic

```typescript
// Skip self-trading (same user)
if (oppositeOrder.user_id === newOrder.user_id) {
  matchingOrders.shift()
  continue
}
```

### Why Prevent Self-Trading?

1. **Prevent Wash Trading:**
   - Users cannot artificially inflate trading volume
   - Maintains market integrity

2. **Prevent Price Manipulation:**
   - Users cannot create fake price movements
   - Ensures fair price discovery

3. **Regulatory Compliance:**
   - Most exchanges prevent or limit self-trading
   - Compliance with trading regulations

---

## 7. Partial Fills

### How Partial Fills Work

1. **Order Partially Matched:**
   - `filled_quantity < quantity`
   - `status = 'partially_filled'`
   - Remaining quantity stays in orderbook

2. **Order Fully Matched:**
   - `filled_quantity = quantity`
   - `status = 'filled'`
   - Removed from orderbook

3. **Multiple Fills:**
   - Order can match with multiple opposite orders
   - Each match creates a separate trade execution
   - Order status updated after each fill

### Example

**Order:** Buy 100 NOP at $1.50

**Execution:**
1. Match with Sell 50 NOP at $1.50 → Fill 50 (partially_filled)
2. Match with Sell 30 NOP at $1.50 → Fill 30 (partially_filled)
3. Match with Sell 20 NOP at $1.50 → Fill 20 (filled)

**Result:**
- Total filled: 100 NOP
- Status: `filled`
- 3 separate trade executions

---

## 8. Atomic Operations

### Transaction Safety

All matching operations are atomic:

1. **Order Creation:**
   - Order created in database
   - Matching starts only after order is saved

2. **Trade Execution:**
   - Trade records created
   - Order status updated
   - Filled quantities updated
   - All or nothing (atomic)

3. **Error Handling:**
   - If any step fails, entire operation rolls back
   - Order remains in original state
   - No partial updates

---

## 9. Market Order Execution

### Market Buy Orders

**Behavior:**
- No price limit
- Matches immediately at best available price
- Consumes orders from lowest ask price up

**Example:**
- Order: Market buy 100 NOP
- Orderbook asks: $1.50 (50), $1.51 (30), $1.52 (20)
- Execution: Fill 50 at $1.50, 30 at $1.51, 20 at $1.52
- Average price: $1.507

### Market Sell Orders

**Behavior:**
- No price limit
- Matches immediately at best available price
- Consumes orders from highest bid price down

**Example:**
- Order: Market sell 100 NOP
- Orderbook bids: $1.50 (50), $1.49 (30), $1.48 (20)
- Execution: Fill 50 at $1.50, 30 at $1.49, 20 at $1.48
- Average price: $1.493

---

## 10. Order Status Transitions

### Valid Transitions

```
open → partially_filled → filled
  ↓
canceled
```

### Status Rules

1. **`open` → `partially_filled`:**
   - When first match occurs
   - `filled_quantity > 0` and `filled_quantity < quantity`

2. **`open` → `filled`:**
   - When fully matched in single execution
   - `filled_quantity = quantity`

3. **`partially_filled` → `filled`:**
   - When remaining quantity is matched
   - `filled_quantity = quantity`

4. **`open` → `canceled`:**
   - When user cancels order
   - `filled_quantity = 0`

5. **`partially_filled` → `canceled`:**
   - When user cancels remaining quantity
   - `filled_quantity` stays as is (partial fill kept)

---

## 11. Performance Considerations

### Matching Efficiency

1. **Indexed Queries:**
   - Orders indexed by `(market_symbol, side, status, price, created_at)`
   - Fast lookup of matching orders

2. **Price-Level Aggregation:**
   - Orders aggregated by price level
   - Reduces matching complexity

3. **Early Exit:**
   - Stop matching when order is fully filled
   - Skip self-trading orders early

### Scalability

1. **Orderbook Depth:**
   - Limit orderbook depth (e.g., top 50 levels)
   - Reduces matching time

2. **Parallel Processing:**
   - Process multiple markets in parallel
   - Separate matching engines per market

3. **Caching:**
   - Cache orderbook snapshots
   - Reduce database queries

---

## 12. Error Handling

### Common Errors

1. **Insufficient Balance:**
   - Check before order placement
   - Prevent invalid orders

2. **Market Closed:**
   - Reject orders for closed markets
   - Return clear error message

3. **Invalid Price/Quantity:**
   - Validate before matching
   - Reject invalid orders

4. **Self-Trading:**
   - Skip silently (not an error)
   - Continue with next order

---

## Resources

- **Matching Engine:** `lib/services/matchingEngine.ts`
- **Order Model:** `types/exchange.ts`
- **Order API:** `app/api/orders/route.ts`
- **Database:** `lib/db.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


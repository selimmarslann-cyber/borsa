# AntiCEX - Stop Orders & Conditional Orders Documentation

**Advanced Order Types: Stop-Market, Stop-Limit, OCO, and Trailing Stop**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda conditional order sisteminin (stop-market, stop-limit, OCO, trailing stop) nasıl çalıştığını, trigger mekanizmasını ve order tiplerini açıklar.

**Önemli Not:** Conditional orders, trigger olduktan sonra normal order'a dönüşür ve matching engine tarafından işlenir.

---

## 1. Conditional Order Types

### Location
`types/stop-order.ts`

### Types

```typescript
type ConditionalOrderType = 'stop_market' | 'stop_limit' | 'oco' | 'trailing_stop'
```

---

## 2. Stop-Market Orders

### Definition
**Stop-Market Order:** Fiyat trigger price'a ulaştığında otomatik olarak market order'a dönüşen conditional order.

### Use Cases

1. **Stop-Loss:**
   - Sell stop: Fiyat düşerse sat (zararı sınırla)
   - Example: Position at $100, sell stop at $95 → Price hits $95 → Market sell executed

2. **Stop-Buy:**
   - Buy stop: Fiyat yükselirse al (breakout entry)
   - Example: Price at $100, buy stop at $105 → Price hits $105 → Market buy executed

### Interface

```typescript
interface StopOrder {
  id: string
  user_id: string
  market_symbol: string
  side: 'buy' | 'sell'
  trigger_price: number      // Price at which to trigger
  order_type: 'stop_market'
  quantity: number
  status: 'active' | 'triggered' | 'canceled'
  created_at: Date
  triggered_at?: Date
}
```

### Trigger Logic

**Sell Stop:**
- Triggers when: `currentPrice <= triggerPrice`
- Creates: Market sell order

**Buy Stop:**
- Triggers when: `currentPrice >= triggerPrice`
- Creates: Market buy order

---

## 3. Stop-Limit Orders

### Definition
**Stop-Limit Order:** Fiyat trigger price'a ulaştığında otomatik olarak limit order'a dönüşen conditional order.

### Use Cases

1. **Stop-Loss with Limit:**
   - Sell stop-limit: Fiyat düşerse, limit price'tan sat
   - Example: Position at $100, stop at $95, limit at $94 → Price hits $95 → Limit sell at $94 created

2. **Stop-Buy with Limit:**
   - Buy stop-limit: Fiyat yükselirse, limit price'tan al
   - Example: Price at $100, stop at $105, limit at $106 → Price hits $105 → Limit buy at $106 created

### Interface

```typescript
interface StopOrder {
  id: string
  user_id: string
  market_symbol: string
  side: 'buy' | 'sell'
  trigger_price: number      // Price at which to trigger
  limit_price: number        // Limit price after trigger
  order_type: 'stop_limit'
  quantity: number
  status: 'active' | 'triggered' | 'canceled'
  created_at: Date
  triggered_at?: Date
}
```

### Trigger Logic

**Sell Stop-Limit:**
- Triggers when: `currentPrice <= triggerPrice`
- Creates: Limit sell order at `limitPrice`

**Buy Stop-Limit:**
- Triggers when: `currentPrice >= triggerPrice`
- Creates: Limit buy order at `limitPrice`

---

## 4. OCO Orders (One Cancels Other)

### Definition
**OCO Order:** İki bacaklı conditional order. Biri tetiklendiğinde diğeri otomatik olarak iptal olur.

### Use Cases

1. **Take-Profit + Stop-Loss:**
   - Profit leg: Kar hedefi (take-profit)
   - Stop leg: Zarar sınırı (stop-loss)
   - Example: Position at $100, profit at $110, stop at $95
     - Price hits $110 → Profit leg triggers → Stop leg canceled
     - Price hits $95 → Stop leg triggers → Profit leg canceled

### Interface

```typescript
interface OCOOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  quantity: number
  profitTriggerPrice: number  // Take-profit trigger price
  profitLimitPrice: number    // Take-profit limit price
  stopTriggerPrice: number    // Stop-loss trigger price
  stopLimitPrice?: number     // Stop-loss limit price (optional)
}
```

### Structure

**OCO Order consists of two legs:**

1. **Profit Leg (Take-Profit):**
   - `order_type: 'oco'`
   - `parent_order_id: ocoGroupId`
   - Triggers at `profitTriggerPrice`
   - Creates limit order at `profitLimitPrice`

2. **Stop Leg (Stop-Loss):**
   - `order_type: 'oco' | 'stop_market'`
   - `parent_order_id: ocoGroupId` (same as profit leg)
   - Triggers at `stopTriggerPrice`
   - Creates market/limit order at `stopLimitPrice`

### Trigger Logic

1. **One leg triggers:**
   - Leg status → `'triggered'`
   - Creates order via matching engine
   - Other leg status → `'canceled'`

2. **Atomic operation:**
   - Both legs checked atomically
   - Only one can trigger
   - Other automatically canceled

---

## 5. Trailing Stop Orders

### Definition
**Trailing Stop Order:** Fiyatı takip eden stop-loss. Fiyat yükselirse stop-loss seviyesi de yükselir (profit korunur), fiyat düşerse stop-loss tetiklenir.

### Use Cases

1. **Trailing Stop-Loss:**
   - Sell trailing stop: Fiyat yükselirse stop-loss seviyesi yükselir
   - Example: Position at $100, trailing 2%
     - Price → $110: Stop-loss → $107.80 (110 * 0.98)
     - Price → $120: Stop-loss → $117.60 (120 * 0.98)
     - Price → $115: Stop-loss stays at $117.60
     - Price → $117: Stop-loss triggers → Market sell

### Interface

```typescript
interface TrailingStopOrderInput {
  marketSymbol: string
  side: 'buy' | 'sell'
  quantity: number
  trailingOffsetPct: number   // Percentage offset (e.g., 2% = 0.02)
  triggerPrice?: number       // Initial trigger price (optional)
}
```

### Trigger Logic

**Sell Trailing Stop:**
1. **Price rises:**
   - `lastReferencePrice` updated
   - `triggerPrice = currentPrice * (1 - trailingOffsetPct)`
   - Stop-loss level rises (profit protected)

2. **Price falls:**
   - `triggerPrice` remains constant
   - When `currentPrice <= triggerPrice` → Triggers

**Buy Trailing Stop:**
1. **Price falls:**
   - `lastReferencePrice` updated
   - `triggerPrice = currentPrice * (1 + trailingOffsetPct)`
   - Stop-buy level falls

2. **Price rises:**
   - `triggerPrice` remains constant
   - When `currentPrice >= triggerPrice` → Triggers

### Example

**Sell Trailing Stop (2% offset):**

```
Initial: Price = $100, Trigger = $98 (100 * 0.98)
Price → $110: Trigger = $107.80 (110 * 0.98)
Price → $120: Trigger = $117.60 (120 * 0.98)
Price → $115: Trigger stays at $117.60 (price fell)
Price → $117: Trigger fires → Market sell at $117
```

---

## 6. Trigger Mechanism

### Location
`lib/services/stopOrderTrigger.ts`

### Process

```
1. Price monitoring job runs periodically
   ↓
2. For each market:
   - Get current price (last_price from stats)
   - Get active conditional orders
   ↓
3. For each conditional order:
   - Check trigger conditions
   - Update trailing stop reference prices
   - Trigger if conditions met
   ↓
4. When triggered:
   - Mark order as 'triggered'
   - Create normal order via matching engine
   - Cancel OCO other leg (if OCO)
   ↓
5. Order enters matching engine
   - Processed like any normal order
   - Matches with opposite-side orders
```

### Trigger Check Logic

```typescript
// Regular Stop & Stop-Limit
if (side === 'sell') {
  trigger = currentPrice <= triggerPrice
} else {
  trigger = currentPrice >= triggerPrice
}

// Trailing Stop
if (side === 'sell') {
  if (currentPrice > lastReference) {
    // Update reference and trigger price
    lastReference = currentPrice
    triggerPrice = currentPrice * (1 - trailingOffsetPct)
  } else {
    // Check trigger
    trigger = currentPrice <= triggerPrice
  }
}
```

---

## 7. API Endpoints

### POST /api/stop-orders

**Purpose:** Create stop-market, stop-limit, or trailing stop order

**Request Body:**
```json
{
  "marketSymbol": "NOP/USDT",
  "side": "sell",
  "triggerPrice": 95,
  "quantity": 100,
  "orderType": "stop_market"  // or "stop_limit", "trailing_stop"
}
```

**Stop-Limit Request:**
```json
{
  "marketSymbol": "NOP/USDT",
  "side": "sell",
  "triggerPrice": 95,
  "limitPrice": 94,
  "quantity": 100,
  "orderType": "stop_limit"
}
```

**Trailing Stop Request:**
```json
{
  "marketSymbol": "NOP/USDT",
  "side": "sell",
  "quantity": 100,
  "trailingOffsetPct": 0.02  // 2%
}
```

### POST /api/stop-orders/[id]/cancel

**Purpose:** Cancel conditional order

---

## 8. OCO API (Planned)

### POST /api/oco-orders

**Request Body:**
```json
{
  "marketSymbol": "NOP/USDT",
  "side": "sell",
  "quantity": 100,
  "profitTriggerPrice": 110,
  "profitLimitPrice": 109.5,
  "stopTriggerPrice": 95,
  "stopLimitPrice": 94.5
}
```

---

## 9. Best Practices

### Stop-Market vs Stop-Limit

1. **Stop-Market:**
   - Faster execution
   - Guaranteed fill
   - Higher slippage risk

2. **Stop-Limit:**
   - Price protection
   - Lower slippage risk
   - May not fill if market gaps

### Trailing Stop Usage

1. **Volatile Markets:**
   - Use wider trailing offset (3-5%)
   - Prevents premature triggers

2. **Stable Markets:**
   - Use tighter trailing offset (1-2%)
   - Better profit protection

### OCO Orders

1. **Position Management:**
   - Set both profit target and stop-loss
   - One automatically cancels the other

2. **Risk Management:**
   - Never risk more than you can afford to lose
   - Set stop-loss closer than profit target

---

## 10. Risk Considerations

### Slippage

- **Stop-Market:** Executes at market price (may have slippage)
- **Stop-Limit:** Executes at limit price (may not fill if market gaps)

### Price Gaps

- Stop orders may trigger at worse prices than expected
- Market can gap past trigger price
- Use limit orders for better price control

### Trailing Stop Behavior

- Trailing stop only moves in favorable direction
- Once price reverses, trigger price locks
- May trigger during normal volatility

---

## Resources

- **Conditional Order Types:** `types/stop-order.ts`
- **Trigger Service:** `lib/services/stopOrderTrigger.ts`
- **OCO Manager:** `lib/services/ocoOrderManager.ts`
- **Stop Order API:** `app/api/stop-orders/route.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


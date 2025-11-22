# AntiCEX - Market Statistics Documentation

**24h Market Statistics with Liquidity & Spread Filtering**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda 24-saatlik market istatistiklerinin nasıl hesaplandığını, likidite ve spread filtrelemesinin nasıl çalıştığını ve gainers/losers listelerinin nasıl oluşturulduğunu açıklar.

---

## 1. Market Stats 24h Model

### Location
`types/market.ts`

### Interface: `MarketStats24h`

**Core Fields:**
```typescript
interface MarketStats24h {
  id: string                    // Unique stats ID
  market_id: string             // Reference to Market.id
  market_symbol: string         // e.g., "NOP/USDT"
  base_symbol: string           // e.g., "NOP"
  quote_symbol: string          // e.g., "USDT"
  
  // Price data
  last_price: number            // Last trade price
  open_24h: number              // Opening price 24h ago
  price_change_abs: number      // Absolute price change
  price_change_pct: number      // Percentage price change
  high_24h: number              // Highest price in last 24h
  low_24h: number               // Lowest price in last 24h
  
  // Volume data
  volume_24h_base: number       // Base asset volume
  volume_24h_quote: number      // Quote asset volume (USDT)
  
  // Trade count
  trades_24h: number            // Number of trades
  
  // Liquidity & Spread data (for gainers filtering)
  best_bid_price?: number       // Best bid price from orderbook
  best_ask_price?: number       // Best ask price from orderbook
  bid_liquidity_usd?: number    // Bid liquidity (within 2% of last price)
  ask_liquidity_usd?: number    // Ask liquidity (within 2% of last price)
  effective_liquidity_usd?: number  // Effective liquidity = min(bid, ask)
  spread_pct?: number           // Spread percentage
  is_liquidity_risky?: boolean  // Liquidity risk flag
  
  // Timestamps
  updated_at: Date              // Last update timestamp
}
```

---

## 2. Liquidity Calculation

### Location
`lib/liquidity.ts`

### Concepts

#### Bid Liquidity
Total USD value of buy orders within 2% below the last price.

**Calculation:**
```typescript
minBidPrice = lastPrice * (1 - 0.02)  // 2% below
bidLiquidityUsd = SUM(bid.price * bid.amount) 
  WHERE bid.price >= minBidPrice
```

#### Ask Liquidity
Total USD value of sell orders within 2% above the last price.

**Calculation:**
```typescript
maxAskPrice = lastPrice * (1 + 0.02)  // 2% above
askLiquidityUsd = SUM(ask.price * ask.amount)
  WHERE ask.price <= maxAskPrice
```

#### Effective Liquidity
Minimum of bid and ask liquidity. This represents the actual tradable liquidity on both sides.

**Formula:**
```typescript
effectiveLiquidityUsd = Math.min(bidLiquidityUsd, askLiquidityUsd)
```

**Why?**
- If bid liquidity is $10,000 and ask liquidity is $5,000, effective liquidity is $5,000
- This ensures both buy and sell orders can be executed without significant slippage

---

## 3. Spread Calculation

### Location
`lib/liquidity.ts`

### Formula

```typescript
spreadPct = ((bestAskPrice - bestBidPrice) / lastPrice) * 100
```

**Example:**
- Best Bid: $100
- Best Ask: $102
- Last Price: $101
- Spread: ((102 - 100) / 101) * 100 = **1.98%**

**Interpretation:**
- **Low spread (< 1%):** Highly liquid market
- **Medium spread (1-3%):** Normal liquidity
- **High spread (> 3%):** Low liquidity, potential risk

---

## 4. Liquidity Risk Detection

### Location
`lib/liquidity.ts`

### Flag: `isLiquidityRisky`

**Purpose:** Detect markets with significant liquidity drops (potential rug-pull indicators).

**Logic:**
```typescript
isLiquidityRisky = 
  (currentEffectiveLiquidityUsd < LIQUIDITY_RISK_LOW) ||
  (previousEffectiveLiquidityUsd >= LIQUIDITY_RISK_THRESHOLD &&
   currentEffectiveLiquidityUsd < LIQUIDITY_RISK_LOW)
```

**Example Scenarios:**

1. **Low Absolute Liquidity:**
   - Current: $800 USD (below $1,000 threshold)
   - Result: `isLiquidityRisky = true`

2. **Significant Drop:**
   - Previous: $6,000 USD (above $5,000 threshold)
   - Current: $900 USD (below $1,000 threshold)
   - Result: `isLiquidityRisky = true`

3. **Normal Liquidity:**
   - Previous: $3,000 USD
   - Current: $4,500 USD
   - Result: `isLiquidityRisky = false`

---

## 5. Configuration

### Location
`lib/config.ts`

### Thresholds

```typescript
MARKET_FILTER_CONFIG = {
  // Volume threshold (minimum 24h volume in USDT)
  MIN_VOLUME_24H_USD: 10000,

  // Liquidity threshold (minimum effective liquidity in USDT)
  MIN_EFFECTIVE_LIQUIDITY_USD: 5000,

  // Spread threshold (maximum spread percentage)
  MAX_SPREAD_PCT: 3.0,

  // Liquidity risk thresholds
  LIQUIDITY_RISK_THRESHOLD: 5000,  // Previous liquidity must be above this
  LIQUIDITY_RISK_LOW: 1000,        // Current liquidity below this is risky

  // Liquidity depth percentage (e.g., 2% = 0.02)
  LIQUIDITY_DEPTH_PCT: 0.02,
}
```

### Environment Variables

All thresholds can be configured via environment variables:

```bash
MIN_VOLUME_24H_USD=10000
MIN_EFFECTIVE_LIQUIDITY_USD=5000
MAX_SPREAD_PCT=3.0
LIQUIDITY_RISK_THRESHOLD=5000
LIQUIDITY_RISK_LOW=1000
LIQUIDITY_DEPTH_PCT=0.02
```

---

## 6. Gainers Filtering

### Location
`app/api/markets/stats/route.ts`

### Filter Criteria

**Gainers list now requires ALL of the following:**

1. **Positive Price Change:**
   ```typescript
   price_change_pct > 0
   ```

2. **Minimum Volume:**
   ```typescript
   volume_24h_quote >= MIN_VOLUME_24H_USD (default: $10,000)
   ```

3. **Minimum Liquidity:**
   ```typescript
   effective_liquidity_usd >= MIN_EFFECTIVE_LIQUIDITY_USD (default: $5,000)
   ```

4. **Maximum Spread:**
   ```typescript
   spread_pct <= MAX_SPREAD_PCT (default: 3.0%)
   ```

5. **No Liquidity Risk:**
   ```typescript
   is_liquidity_risky === false
   ```

**Sorting:**
- Order by `price_change_pct` DESC (highest gainers first)

### Example Filtered Markets

**✅ Included:**
- Price: +15%
- Volume: $50,000
- Liquidity: $8,000
- Spread: 1.5%
- Risk: false

**❌ Excluded (Low Volume):**
- Price: +25%
- Volume: $5,000 (below $10,000 threshold)
- Liquidity: $10,000
- Spread: 1.0%

**❌ Excluded (Low Liquidity):**
- Price: +20%
- Volume: $30,000
- Liquidity: $3,000 (below $5,000 threshold)
- Spread: 2.0%

**❌ Excluded (High Spread):**
- Price: +18%
- Volume: $25,000
- Liquidity: $6,000
- Spread: 4.5% (above 3.0% threshold)

**❌ Excluded (Risky Liquidity):**
- Price: +12%
- Volume: $40,000
- Liquidity: $800 (risky drop)
- Spread: 1.2%
- Risk: true

---

## 7. Recompute Job

### Location
`scripts/recompute-24h-stats.ts`

### Logic Flow

```
For each active market:
  1. Get trades from last 24h
  2. Calculate price stats (open, last, high, low, volume)
  3. Get previous stats (for liquidity risk detection)
  4. Fetch orderbook snapshot
  5. Calculate best prices (bestBidPrice, bestAskPrice)
  6. Calculate bid liquidity (within 2% below last price)
  7. Calculate ask liquidity (within 2% above last price)
  8. Calculate effective liquidity (min of bid and ask)
  9. Calculate spread percentage
  10. Check liquidity risk flag
  11. Upsert market stats to database
```

### Usage

```bash
# Run recompute job manually
npm run recompute-stats

# Or via API
curl http://localhost:3000/api/recompute-stats
```

### Cron Schedule (Production)

```typescript
// Run every minute
cron.schedule('*/1 * * * *', recompute24hStats)
```

---

## 8. API Endpoint

### GET /api/markets/stats

**Query Parameters:**
- `tab` (optional): `gainers` | `losers` | `volume` | `all` (default: `all`)

**Response:**
```json
{
  "tab": "gainers",
  "markets": [
    {
      "symbol": "NOP/USDT",
      "name": "Noop Token",
      "stats": {
        "last_price": 1.5,
        "price_change_pct": 15.5,
        "volume_24h_quote": 50000,
        "effective_liquidity_usd": 8000,
        "spread_pct": 1.5,
        "is_liquidity_risky": false,
        ...
      }
    }
  ],
  "count": 5
}
```

### Gainers Filtering

**Before (Old):**
- Only filtered by: `price_change_pct > 0`
- Sorted by: `price_change_pct DESC`

**After (New):**
- Filtered by:
  - `price_change_pct > 0`
  - `volume_24h_quote >= 10,000`
  - `effective_liquidity_usd >= 5,000`
  - `spread_pct <= 3.0`
  - `is_liquidity_risky === false`
- Sorted by: `price_change_pct DESC`

---

## 9. Field Definitions

### `effectiveLiquidityUsd`

**Definition:** Minimum of bid and ask liquidity within 2% of last price.

**Purpose:** Represents the actual tradable liquidity on both sides of the orderbook.

**Example:**
- Bid liquidity (within 2% below): $10,000
- Ask liquidity (within 2% above): $8,000
- Effective liquidity: **$8,000** (minimum)

**Why Minimum?**
- Ensures both buy and sell orders can be executed without significant slippage
- Prevents "one-sided" liquidity (fake buy orders, no sell orders)

---

### `spreadPct`

**Definition:** Spread as percentage of last price.

**Formula:**
```
spreadPct = ((bestAskPrice - bestBidPrice) / lastPrice) * 100
```

**Example:**
- Best Bid: $100
- Best Ask: $102
- Last Price: $101
- Spread: **1.98%**

**Interpretation:**
- **< 1%:** Very liquid (tight spread)
- **1-3%:** Normal liquidity
- **> 3%:** Low liquidity (wide spread, potential risk)

**Why Filter?**
- Wide spreads indicate low liquidity
- Markets with high spreads are easier to manipulate
- Prevents low-liquidity coins from appearing in gainers

---

### `isLiquidityRisky`

**Definition:** Boolean flag indicating if market has risky liquidity (potential rug-pull).

**Detection Logic:**
1. **Absolute Low Liquidity:**
   - Current effective liquidity < $1,000

2. **Significant Drop:**
   - Previous effective liquidity >= $5,000
   - Current effective liquidity < $1,000

**Purpose:**
- Detect markets with sudden liquidity drops
- Prevent rug-pull coins from appearing in gainers
- Alert users to potential risks

**Example Scenarios:**

1. **Normal Market:**
   - Previous: $3,000
   - Current: $4,500
   - Risk: **false** ✅

2. **Low Liquidity:**
   - Previous: $2,000
   - Current: $800
   - Risk: **true** ⚠️ (below $1,000 threshold)

3. **Significant Drop:**
   - Previous: $6,000
   - Current: $900
   - Risk: **true** ⚠️ (dropped from $6k to $900)

---

## 10. Best Practices

### Setting Thresholds

1. **Volume Threshold:**
   - Too low: Includes low-activity coins
   - Too high: Excludes legitimate small-cap coins
   - Recommendation: Start with $10,000, adjust based on market size

2. **Liquidity Threshold:**
   - Too low: Includes markets with fake liquidity
   - Too high: Excludes legitimate markets
   - Recommendation: Start with $5,000, adjust based on average market liquidity

3. **Spread Threshold:**
   - Too low: Excludes markets with temporary spread spikes
   - Too high: Includes low-liquidity markets
   - Recommendation: Start with 3%, adjust based on market conditions

4. **Risk Threshold:**
   - Too sensitive: Flags normal liquidity fluctuations
   - Too loose: Misses actual rug-pulls
   - Recommendation: Monitor over time, adjust based on false positive rate

### Monitoring

1. **Track Filtered Markets:**
   - Log markets excluded by each filter
   - Monitor false positive rate

2. **Adjust Thresholds:**
   - Review weekly/monthly
   - Adjust based on market conditions
   - A/B test threshold changes

3. **User Feedback:**
   - Allow users to report false positives
   - Adjust thresholds based on feedback

---

## 11. Future Enhancements

### Planned Features

1. **Dynamic Thresholds:**
   - Adjust thresholds based on market conditions
   - Different thresholds for different market caps

2. **Advanced Risk Detection:**
   - Multi-factor risk scoring
   - Machine learning-based risk detection
   - Historical pattern analysis

3. **Real-time Monitoring:**
   - WebSocket updates for liquidity changes
   - Alert system for risky markets
   - Dashboard for liquidity monitoring

4. **Market Cap Categories:**
   - Small-cap: Lower thresholds
   - Mid-cap: Medium thresholds
   - Large-cap: Higher thresholds

5. **User Preferences:**
   - Allow users to customize filter thresholds
   - Risk tolerance settings
   - Whitelist/blacklist markets

---

## Resources

- **Market Stats Model:** `types/market.ts`
- **Liquidity Calculations:** `lib/liquidity.ts`
- **Configuration:** `lib/config.ts`
- **Recompute Job:** `scripts/recompute-24h-stats.ts`
- **API Endpoint:** `app/api/markets/stats/route.ts`
- **Orderbook API:** `app/api/markets/[symbol]/orderbook/route.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


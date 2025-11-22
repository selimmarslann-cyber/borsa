# AntiCEX - Chart (OHLC/Kline) Integration

**TradingView-style Candlestick Chart Integration**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda OHLC (Open, High, Low, Close) / Kline data'sının nasıl hesaplandığı, API endpoint'lerinin nasıl çalıştığı ve chart component'inin nasıl kullanıldığını açıklar.

---

## 1. OHLC Calculation Helper

### Location
`lib/ohlc.ts`

### Function: `computeKlinesFromTrades`

**Purpose:** Trade verisinden OHLC/Kline candle'ları hesaplar.

**Signature:**
```typescript
function computeKlinesFromTrades(
  trades: Trade[],
  interval: string = '1m',
  startTime?: Date,
  endTime?: Date,
  initialPrice?: number
): Kline[]
```

**Parameters:**
- `trades`: Trade array (unsorted acceptable)
- `interval`: Time interval ('1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '8h', '12h', '1d')
- `startTime`: Optional start time (default: 24h ago)
- `endTime`: Optional end time (default: now)
- `initialPrice`: Optional initial price for flat candles when no trades exist

**Returns:**
```typescript
interface Kline {
  t: number              // timestamp (milliseconds)
  o: number              // open price
  h: number              // high price
  l: number              // low price
  c: number              // close price
  volume_base: number    // base asset volume
  volume_quote: number   // quote asset volume
}
```

**Algorithm:**
1. Filter trades by time range (default: last 24h)
2. Sort trades by timestamp (ascending)
3. Group trades by candle interval (round down to interval start)
4. For each candle:
   - `open`: First trade price in interval
   - `high`: Maximum price in interval
   - `low`: Minimum price in interval
   - `close`: Last trade price in interval
   - `volume_base`: Sum of quantities
   - `volume_quote`: Sum of (price * quantity)
5. Fill gaps with flat candles (if no trades in interval)
6. Return sorted array (by timestamp)

**Example:**
```typescript
const trades = [
  { price: 1.5, quantity: 10, timestamp: new Date('2024-01-01T10:00:00Z') },
  { price: 1.52, quantity: 5, timestamp: new Date('2024-01-01T10:00:30Z') },
  { price: 1.48, quantity: 8, timestamp: new Date('2024-01-01T10:01:15Z') },
]

const klines = computeKlinesFromTrades(trades, '1m')
// Result: [
//   {
//     t: 1704110400000,  // 10:00:00
//     o: 1.5,
//     h: 1.52,
//     l: 1.48,
//     c: 1.48,
//     volume_base: 23,
//     volume_quote: 34.56
//   }
// ]
```

**Flat Candle Handling:**
- If no trades exist, uses `initialPrice` to create flat candles
- If `initialPrice` not provided, uses previous candle's close price
- Flat candles have: `o === h === l === c === initialPrice`, volume = 0

---

## 2. API Endpoint

### GET /api/markets/[symbol]/klines

**Purpose:** OHLC/Kline data for chart display

**Location:** `app/api/markets/[symbol]/klines/route.ts`

**Query Parameters:**
- `interval` (optional): Time interval ('1m', '5m', '15m', etc.) - default: '1m'
- `limit` (optional): Maximum number of candles - default: 500

**Request Example:**
```http
GET /api/markets/NOP%2FUSDT/klines?interval=1m&limit=500
```

**Response Format:**
```json
[
  {
    "t": 1704110400000,
    "o": 1.5,
    "h": 1.52,
    "l": 1.48,
    "c": 1.49,
    "volume_base": 100.5,
    "volume_quote": 150.75
  },
  ...
]
```

**Logic:**
1. Decode market symbol from URL
2. Get trades from database for this market
3. Get initial price from market stats (for flat candles)
4. Compute klines using `computeKlinesFromTrades()`
5. Limit results to requested number
6. Return JSON array

**Error Handling:**
- Returns empty array if no trades and no initial price
- Returns 500 error if calculation fails

**Example Response:**
```json
[
  {
    "t": 1704110400000,
    "o": 1.5000,
    "h": 1.5200,
    "l": 1.4800,
    "c": 1.4900,
    "volume_base": 100.5,
    "volume_quote": 150.75
  }
]
```

---

## 3. MarketChart Component

### Location
`components/MarketChart.tsx`

### Props
```typescript
interface MarketChartProps {
  symbol: string                    // Market symbol (e.g., "NOP/USDT")
  interval?: string                 // Time interval (default: '1m')
  height?: number                   // Chart height (default: 400)
  showIntervalSelector?: boolean    // Show interval toolbar (default: true)
}
```

### Features

#### 1. **Chart Library**
- Uses `lightweight-charts` (TradingView's open-source chart library)
- Candlestick chart type
- Binance-style dark theme

#### 2. **Interval Selector**
- Toolbar with interval buttons: 1m, 5m, 15m, 30m, 1h, 4h, 1d
- Active interval highlighted with accent color
- Click to change interval (reloads chart data)

#### 3. **Chart Styling**
```typescript
{
  layout: {
    background: '#050814',    // bg-surface
    textColor: '#9CA3AF',     // text-muted
  },
  grid: {
    vertLines: { color: '#1F2937', style: 0 },  // border-subtle
    horzLines: { color: '#1F2937', style: 0 },  // border-subtle
  },
  candlestickSeries: {
    upColor: '#22C55E',       // accent-primary (green)
    downColor: '#EF4444',     // danger (red)
  }
}
```

#### 4. **Data Fetching**
- Fetches from `/api/markets/[symbol]/klines?interval={interval}&limit=500`
- Auto-refreshes:
  - Small intervals (1m, 3m, 5m): Every 5 seconds
  - Large intervals (15m+): Every 30 seconds
- Loading state while fetching
- Error state if fetch fails

#### 5. **Chart Updates**
- Updates when `symbol` changes
- Updates when `interval` changes
- Auto-resize on window resize
- Fits content automatically after data load

### Usage Example

```tsx
<MarketChart
  symbol="NOP/USDT"
  interval="1m"
  height={500}
  showIntervalSelector={true}
/>
```

### Data Flow

```
MarketChart component
  ↓
useEffect (symbol/interval changes)
  ↓
Fetch: /api/markets/[symbol]/klines?interval={interval}
  ↓
API endpoint: computeKlinesFromTrades()
  ↓
Convert to chart format (time in seconds)
  ↓
Update candlestick series
  ↓
Chart renders
```

---

## 4. Interval Support

### Supported Intervals

| Interval | Minutes | Label | Use Case |
|----------|---------|-------|----------|
| 1m | 1 | 1m | Short-term trading |
| 3m | 3 | 3m | Short-term trading |
| 5m | 5 | 5m | Short-term trading |
| 15m | 15 | 15m | Medium-term analysis |
| 30m | 30 | 30m | Medium-term analysis |
| 1h | 60 | 1h | Daily trading |
| 2h | 120 | 2h | Swing trading |
| 4h | 240 | 4h | Swing trading |
| 6h | 360 | 6h | Long-term analysis |
| 8h | 480 | 8h | Long-term analysis |
| 12h | 720 | 12h | Long-term analysis |
| 1d | 1440 | 1d | Daily analysis |

### Interval Selection

Interval selector located above chart:
- Small intervals (1m-5m): Best for active trading
- Medium intervals (15m-1h): Best for swing trading
- Large intervals (4h-1d): Best for long-term analysis

---

## 5. Chart Data Format

### Kline Format (API)
```typescript
interface Kline {
  t: number              // timestamp (milliseconds, Unix epoch)
  o: number              // open price
  h: number              // high price
  l: number              // low price
  c: number              // close price
  volume_base: number    // base asset volume
  volume_quote: number   // quote asset volume
}
```

### Chart Format (lightweight-charts)
```typescript
interface ChartCandle {
  time: number           // timestamp (seconds, Unix epoch)
  open: number           // open price
  high: number           // high price
  low: number            // low price
  close: number          // close price
}
```

**Conversion:**
- `time`: `Math.floor(k.t / 1000)` (milliseconds → seconds)
- Volume data not used in candlestick series (can be added as separate series)

---

## 6. Edge Cases

### No Trades

**Scenario:** Market has no trades in last 24h

**Handling:**
1. API checks for `last_price` from market stats
2. If `last_price > 0`, returns flat candles at that price
3. If no `last_price`, returns empty array
4. Chart shows error message: "No data available"

**Example:**
```json
[
  {
    "t": 1704110400000,
    "o": 1.5,
    "h": 1.5,
    "l": 1.5,
    "c": 1.5,
    "volume_base": 0,
    "volume_quote": 0
  }
]
```

### Single Trade

**Scenario:** Market has only one trade in interval

**Handling:**
- `open === high === low === close === trade.price`
- Volume = trade quantity

### Gap Filling

**Scenario:** Missing candles in time range

**Handling:**
- Fills gaps with flat candles
- Uses previous candle's close price
- Volume = 0 for gap candles

---

## 7. Performance Considerations

### Data Limits

- **Default limit:** 500 candles per request
- **Calculation time:** O(n) where n = number of trades
- **Chart rendering:** Optimized by lightweight-charts (virtual scrolling)

### Optimization Tips

1. **Limit Trade Queries:**
   - Only fetch trades within time range
   - Use indexed queries on `executed_at` or `timestamp`

2. **Caching:**
   - Consider caching computed klines (with TTL)
   - Cache key: `market_symbol:interval:time_range`

3. **Lazy Loading:**
   - Load chart data only when component mounts
   - Don't pre-fetch for all markets

4. **Interval Selection:**
   - Larger intervals = fewer candles = faster rendering
   - Use appropriate interval for use case

---

## 8. Testing

### Manual Testing Steps

1. **Seed Data:**
   ```bash
   npm run seed
   ```

2. **Verify API:**
   ```bash
   curl http://localhost:3000/api/markets/NOP%2FUSDT/klines?interval=1m&limit=100
   ```

3. **Check Chart:**
   - Navigate to `/trade`
   - Select a market
   - Verify chart renders with candles
   - Try different intervals
   - Verify chart updates on interval change

4. **Test Edge Cases:**
   - Market with no trades → Should show flat candles or error
   - Market with single trade → Should show flat candle
   - Empty market → Should show error message

### Expected Behavior

✅ **Success:**
- Chart displays candlestick data
- Interval selector works
- Chart updates on market change
- Chart updates on interval change
- Auto-refresh works (every 5-30s)

❌ **Error Cases:**
- No data: Shows error message
- Network error: Shows error message
- Invalid interval: Uses default '1m'

---

## 9. Future Enhancements

### Planned Features

1. **Technical Indicators:**
   - SMA (Simple Moving Average)
   - EMA (Exponential Moving Average)
   - MACD
   - Bollinger Bands
   - RSI

2. **Chart Types:**
   - Line chart
   - Area chart
   - Volume chart (separate series)

3. **Drawing Tools:**
   - Trend lines
   - Support/resistance levels
   - Fibonacci retracements

4. **Real-time Updates:**
   - WebSocket integration
   - Live candle updates
   - Streaming data

5. **Advanced Features:**
   - Multiple timeframes
   - Chart layouts (standard/advanced)
   - Chart templates
   - Export chart as image

---

## Resources

- **OHLC Helper:** `lib/ohlc.ts`
- **API Endpoint:** `app/api/markets/[symbol]/klines/route.ts`
- **Chart Component:** `components/MarketChart.tsx`
- **Chart Library:** [lightweight-charts](https://github.com/tradingview/lightweight-charts)
- **Trade Page:** `app/trade/page.tsx`

---

**Last Updated:** 2024  
**Version:** 1.0


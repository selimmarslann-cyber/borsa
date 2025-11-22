# Trading Interface Architecture

## Overview

The Token trade page has been upgraded to a professional Binance/OKX-level trading interface with real-time data, depth visualization, and a clean trade form. All components use robust polling instead of fragile WebSockets for production-ready stability.

## Architecture Components

### 1. Polling Configuration (`lib/config/polling.ts`)

**Centralized polling intervals:**
- Klines: 20s (matches cache TTL)
- Orderbook: 2.5s (real-time feel)
- Trades: 4s (balance between freshness and API load)
- Market Stats: 5s

**Benefits:**
- Easy to tune for production vs development
- Consistent intervals across components
- No magic numbers scattered in code

### 2. Orderbook API (`app/api/markets/orderbook/route.ts`)

**Endpoint:** `GET /api/markets/orderbook?symbol=BTCUSDT&limit=50`

**Features:**
- Fetches from Binance public depth API
- Falls back to simulated data if Binance fails
- Calculates cumulative totals for depth visualization
- Returns normalized format with bids/asks sorted correctly

**Response:**
```typescript
{
  symbol: string
  bids: Array<{ price: number; amount: number; total: number }>
  asks: Array<{ price: number; amount: number; total: number }>
  lastPrice: number
  timestamp: number
  simulated?: boolean
}
```

### 3. Trades API (`app/api/markets/trades/route.ts`)

**Endpoint:** `GET /api/markets/trades?symbol=BTCUSDT&limit=50`

**Features:**
- Fetches from Binance public trades API
- Falls back to simulated data if Binance fails
- Returns trades sorted by time (newest first)
- Includes side (buy/sell) for color-coding

**Response:**
```typescript
{
  symbol: string
  trades: Array<{
    id: string
    price: number
    quantity: number
    side: 'buy' | 'sell'
    timestamp: string
    time: number
  }>
  timestamp: number
  simulated?: boolean
}
```

### 4. OrderBook Component (`components/markets/token/OrderBook.tsx`)

**Features:**
- Two-column layout: asks (red) on top, bids (green) on bottom
- Depth bars showing cumulative size with gradient
- Spread indicator in the middle
- Click price to set in trade form (future)
- Uses `useOrderbook` hook with 2.5s polling

**Binance Pattern:**
- Stacked layout with asks above, bids below
- Visual depth with background gradient
- Compact rows with hover states

### 5. RecentTrades Component (`components/markets/token/RecentTrades.tsx`)

**Features:**
- Color-coded by side (green for buys, red for sells)
- Compact rows with time, price, amount
- Relative time display ("2s ago", "1m ago")
- Uses `useTrades` hook with 4s polling

**Binance Pattern:**
- Compact layout matching Binance trades list
- Color-coded prices
- Newest trades at top

### 6. DepthChart Component (`components/markets/token/DepthChart.tsx`)

**Features:**
- SVG-based depth visualization
- x-axis: price range
- y-axis: cumulative size
- Two areas: bids (green) and asks (red)
- Last price indicator line

**Binance Pattern:**
- Area chart showing market depth
- Visual representation of orderbook liquidity

### 7. TradePanel Component (`components/markets/token/TradePanel.tsx`)

**Features:**
- Limit/Market tabs
- Price input (for limit orders only)
- Amount input with % buttons (25%, 50%, 75%, 100%)
- Total auto-calculation
- Buy/Sell buttons (green/red)
- Form validation
- Demo mode with success alert

**Binance Pattern:**
- Clean two-tab form
- Auto-calculated totals
- Color-coded buy/sell buttons

### 8. TokenChartPanel Updates

**New Features:**
- Chart/Depth tab switcher
- Depth chart view using DepthChart component
- Chart tools only visible in chart mode

## React Query Hooks

### `useOrderbook` Hook

**Features:**
- 2.5s polling interval
- `keepPreviousData: true` prevents flicker
- Returns empty arrays on error (never throws)
- Automatic retry on failure

### `useTrades` Hook

**Features:**
- 4s polling interval
- `keepPreviousData: true` prevents flicker
- Returns empty array on error (never throws)
- Automatic retry on failure

## Data Flow

```
User opens token trade page
  ↓
Token data fetched from /api/markets/token
  ↓
Chart: useKlines hook (20s polling)
Orderbook: useOrderbook hook (2.5s polling)
Trades: useTrades hook (4s polling)
  ↓
Components render with real-time data
  ↓
User submits trade form
  ↓
Validation → Success toast (demo mode)
  ↓
Future: POST /api/orders → Backend integration
```

## Why This Design is Production-Ready

### 1. Robust Polling Instead of WebSockets

**Benefits:**
- No serverless WebSocket issues
- Works reliably in all environments
- Easy to debug and monitor
- Graceful degradation on network issues

**Trade-offs:**
- Slight delay (2-4s) vs instant WebSocket updates
- More API calls (but manageable with caching)

**Future:** Can add WebSocket layer on top without breaking existing code

### 2. Real Data from Binance

**Benefits:**
- Actual market data, not simulated
- Professional-grade accuracy
- Users see real prices and trades

**Fallback:**
- Simulated data if Binance fails
- Never shows empty/broken state

### 3. Stable Component Architecture

**Benefits:**
- Reusable components
- Type-safe with TypeScript
- Easy to test and maintain
- Consistent UX patterns

### 4. Matches CEX UX Patterns

**Binance/OKX Patterns:**
- Stacked orderbook (asks top, bids bottom)
- Color-coded trades (green/red)
- Depth visualization
- Clean trade form with tabs
- Real-time feel with polling

## Performance Optimizations

1. **React Query Caching:** Reduces unnecessary API calls
2. **keepPreviousData:** Prevents flicker on refetch
3. **Polling Intervals:** Balanced between freshness and API load
4. **Client-side Calculations:** Depth totals calculated once

## Future Enhancements

1. **WebSocket Layer:** Add real-time updates on top of polling
2. **Order Execution:** Connect trade form to backend
3. **Price Click:** Click orderbook price to set in trade form
4. **Advanced Orders:** Stop-loss, take-profit, OCO orders
5. **User Balance:** Show available balance in trade form
6. **Order History:** Display user's open orders and history

## Testing Checklist

- [x] Orderbook displays bids and asks correctly
- [x] Depth bars show cumulative totals
- [x] Trades are color-coded by side
- [x] Trade form validates inputs
- [x] Polling works reliably
- [x] Fallback to simulated data on API failure
- [x] Depth chart renders correctly
- [x] Chart/Depth tab switching works
- [x] No flicker on data refresh
- [x] Mobile responsive layout

## Component Integration

The token trade page (`app/markets/[chainId]/[tokenAddress]/page.tsx`) integrates:

1. **Left Panel (70%):**
   - TokenChartPanel with Chart/Depth tabs
   - Real-time klines from Binance/Bybit

2. **Right Panel (30%):**
   - TradePanel (Limit/Market form)
   - OrderBook (bids/asks with depth)
   - RecentTrades (color-coded trade list)

All components use React Query for stable, cached data with automatic polling.


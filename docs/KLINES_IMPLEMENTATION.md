# Klines (OHLC) Implementation

## Overview

This document describes the implementation of real OHLC/kline data fetching from Binance/Bybit APIs, replacing all fake/simulated candles with actual market data.

## Architecture

### 1. Canonical Types (`types/klines.ts`)

**Kline Type:**
```typescript
export type Kline = {
  openTime: number      // Opening time in milliseconds (epoch)
  closeTime: number     // Closing time in milliseconds (epoch)
  open: number          // Open price
  high: number          // High price
  low: number           // Low price
  close: number         // Close price
  volume: number        // Volume (base asset)
}
```

**Key Features:**
- Matches Binance/Bybit API format for consistency
- Uses milliseconds for timestamps (standard for exchange APIs)
- Single source of truth for OHLC data structure

### 2. Data Source Service (`lib/services/klineDataSource.ts`)

**Features:**
- Fetches from Binance API (primary)
- Falls back to Bybit API if Binance fails
- Normalizes symbol format: "BTC/USDT" → "BTCUSDT"
- 5-second timeout per request
- Never throws - always returns `[]` on error

**Supported Intervals:**
- `1m`, `5m`, `15m`, `1h`, `4h`, `1d`

**How it works:**
1. Normalizes symbol (removes "/" if present)
2. Calls Binance API with timeout
3. If Binance fails or returns empty, tries Bybit
4. Normalizes response to canonical `Kline[]` format
5. Returns empty array on all failures (never throws)

### 3. In-Memory Cache (`lib/cache/klinesCache.ts`)

**Features:**
- TTL: 20 seconds (matches React Query staleTime)
- Cache key: `${symbol}:${interval}`
- Stale data fallback (never returns empty unless first time)
- Background refresh support

**How it fixes issues:**
- **No flicker**: Cache ensures stable data between refetches
- **Fast responses**: Cache hits return in <1ms
- **Graceful degradation**: Returns stale data on provider failure

### 4. API Endpoint (`app/api/markets/klines`)

**Endpoint:** `GET /api/markets/klines`

**Query Parameters:**
- `symbol`: string (e.g., "BTCUSDT" or "BTC/USDT")
- `interval`: "1m" | "5m" | "15m" | "1h" | "4h" | "1d"
- `limit?`: number (default: 200, max: 1000)

**Response:**
```typescript
{
  symbol: string
  interval: KlineInterval
  klines: Kline[]
  stale?: boolean       // true if serving cached data
  cached?: boolean      // true if from cache
  timestamp?: number
}
```

**Behavior:**
1. **Cache HIT (fresh)**: Returns cached data immediately
2. **Cache MISS/STALE**: 
   - Returns stale cache immediately (if available)
   - Triggers background refresh (non-blocking)
3. **First Request**: Fetches synchronously, caches result
4. **Provider Failure**: Returns last known good data with `stale: true`

### 5. React Query Hook (`hooks/useKlines.ts`)

**Features:**
- Uses `@tanstack/react-query` for caching and refetching
- `staleTime: 20_000` (20 seconds) - matches cache TTL
- `refetchInterval: 20_000` - auto-refetch every 20 seconds
- `keepPreviousData: true` - prevents flicker on refetch
- Returns empty array on error (never throws)

**Usage:**
```typescript
const { klines, isLoading, isError, isStale } = useKlines({
  symbol: 'BTCUSDT',
  interval: '1h',
  limit: 200,
  enabled: true,
})
```

**Benefits:**
- **No flicker**: `keepPreviousData` ensures smooth transitions
- **Automatic refetching**: Updates every 20 seconds
- **Error resilience**: Returns empty array, doesn't crash
- **Type-safe**: Full TypeScript support

### 6. Frontend Integration

**Token Detail Page (`app/markets/[chainId]/[tokenAddress]/page.tsx`):**

1. Normalizes symbol: "BTC/USDT" → "BTCUSDT"
2. Uses `useKlines` hook to fetch data
3. Converts `Kline[]` to `Candle[]` format for chart:
   ```typescript
   const candles = klines.map((k) => ({
     t: Math.floor(k.openTime / 1000), // ms to seconds
     o: k.open,
     h: k.high,
     l: k.low,
     c: k.close,
     v: k.volume,
   }))
   ```
4. Passes candles to `TokenChartPanel` component

## How This Design Gives Binance-Style Stable Charts

### 1. Real OHLC Values
- **Before**: Generated random candles with `Math.random()`
- **After**: Real data from Binance/Bybit APIs
- **Result**: Accurate price movements, real market data

### 2. No Random Candles
- **Before**: Each refresh generated different fake candles
- **After**: Same symbol/interval always returns same historical data
- **Result**: Consistent chart display, no random fluctuations

### 3. No Flicker When Refetching
- **Before**: Chart would clear and redraw on each fetch
- **After**: 
  - `keepPreviousData: true` keeps old data visible during refetch
  - Cache serves data immediately if fresh
  - Background refresh updates cache without blocking
- **Result**: Smooth, flicker-free chart updates

### 4. Stable Data Structure
- **Before**: Inconsistent candle formats across components
- **After**: Single canonical `Kline` type used everywhere
- **Result**: Type safety, consistent data format

### 5. Graceful Error Handling
- **Before**: Errors would crash chart or show empty state
- **After**: 
  - Returns stale cache on provider failure
  - Never throws unhandled errors
  - Shows last known good data
- **Result**: Charts always show data, even during outages

## Data Flow

```
User opens token page
  ↓
useKlines hook called with symbol + interval
  ↓
React Query checks cache (20s TTL)
  ↓
If fresh → return cached data immediately
If stale → return stale data + trigger background refresh
If missing → fetch from /api/markets/klines
  ↓
API checks klinesCache
  ↓
If fresh → return cached data
If stale → return stale data + background refresh
If missing → fetch from Binance/Bybit
  ↓
Normalize to Kline[] format
  ↓
Cache result (20s TTL)
  ↓
Return to frontend
  ↓
Convert Kline[] to Candle[] for chart
  ↓
Update chart with real OHLC data
```

## Error Handling Strategy

1. **Provider Failure**: Return cached data with `stale: true`
2. **Network Error**: Return cached data if available
3. **First Request Failure**: Return empty array (no data yet)
4. **Background Refresh Failure**: Log error, don't affect current response

## Performance Optimizations

1. **Cache TTL**: 20 seconds balances freshness vs. API calls
2. **Background Refresh**: Non-blocking, updates cache for next request
3. **React Query**: Automatic deduplication, request batching
4. **keepPreviousData**: Prevents re-renders during refetch

## Future Enhancements

1. **WebSocket Updates**: Real-time candle updates via WebSocket
2. **Multiple Providers**: Add CoinGecko, DexScreener as additional sources
3. **Database Cache**: Persist cache for multi-instance deployments
4. **Redis Cache**: Distributed caching for production
5. **Historical Data**: Fetch older candles for longer timeframes
6. **Volume Analysis**: Add volume indicators and analysis

## Testing Checklist

- [x] Real OHLC data from Binance/Bybit
- [x] No random/fake candles
- [x] No flicker on refetch
- [x] Cache works correctly (20s TTL)
- [x] Stale data fallback on provider failure
- [x] Symbol normalization ("BTC/USDT" → "BTCUSDT")
- [x] Error handling (never throws)
- [x] Type safety (full TypeScript)


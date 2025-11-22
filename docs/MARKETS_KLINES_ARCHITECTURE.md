# Markets & Klines Architecture

**Last Updated:** 2024  
**Status:** Production Ready

---

## Overview

This document describes the consolidated, cached architecture for markets and klines data in NONEX. The system ensures fast, reliable data access with a 2-tier klines system that works for ALL markets (majors + shitcoins).

---

## Architecture Principles

1. **Single Source of Truth**: All markets data comes from `/api/markets/top-50`, all klines data comes from `/api/markets/klines`
2. **Caching First**: Server-side caching (60s for markets, 20s for klines) ensures instant responses
3. **2-Tier Klines**: External OHLC for majors, tick-based for all others
4. **No Direct External Calls**: All external API calls go through service layers, never from React components
5. **Stable Responses**: Always return data (even if stale) to prevent empty screens

---

## Markets Data Flow

### API Endpoint: `/api/markets/top-50`

**Query Params:**
- `chain`: "all" | "ethereum" | "bsc" | "solana" | "arbitrum" | "base" | "optimism" | "polygon" | "zksync"
- `tab`: "top50" | "gainers" | "losers" | "new"

**Response:**
```typescript
{
  markets: MarketRow[]
  total: number
  stale?: boolean
  cached?: boolean
  timestamp?: number
}
```

**Flow:**
1. Check `marketsCache` (60s TTL)
2. If fresh → return cached data
3. If stale → return stale data immediately, refresh in background
4. If missing → fetch from `marketDataSource`, cache, return

**Service Layer:**
- `lib/services/marketDataSource.ts` - Fetches from DexScreener, normalizes to MarketRow
- Feeds `tickStore` with price data for each market (enables tick-based klines)

**Cache:**
- `lib/cache/marketsCache.ts` - In-memory cache with 60s TTL
- Key format: `${chain}:${tab}`

---

## Klines Data Flow (2-Tier System)

### API Endpoint: `/api/markets/klines`

**Query Params:**
- `marketId`: string (required) - e.g., "ethereum:0x123...:USDT"
- `interval`: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" (default: "1m")
- `limit`: number (default: 200)

**Response:**
```typescript
{
  marketId: string
  interval: KlineInterval
  klines: Kline[]
  stale?: boolean
  cached?: boolean
  timestamp?: number
}
```

**2-Tier System:**

#### Tier 1: External OHLC (for majors)
- Tries Binance API first
- Falls back to Bybit if Binance fails
- Works for known majors: BTC/USDT, ETH/USDT, BNB/USDT, etc.

#### Tier 2: Tick-Based (for all others)
- Uses `tickStore` (price ticks from market fetches)
- Computes OHLC candles from ticks using `computeKlinesFromTicks`
- Works for ALL tokens, including shitcoins

**Flow:**
1. Check `klinesCache` (20s TTL)
2. If fresh → return cached data
3. If stale → return stale data immediately, refresh in background
4. If missing → call `klineDataSource.fetchKlines`:
   - Try external providers (Binance/Bybit)
   - If fails → use tick-based klines
   - Cache and return

**Service Layer:**
- `lib/services/klineDataSource.ts` - 2-tier klines fetching
- `lib/klines/tickStore.ts` - Stores price ticks per market
- `lib/klines/computeKlinesFromTicks.ts` - Builds OHLC from ticks

**Cache:**
- `lib/cache/klinesCache.ts` - In-memory cache with 20s TTL
- Key format: `${marketId}:${interval}`

---

## React Hooks (Single Source of Truth)

### `useMarketsData`

**Location:** `hooks/useMarketsData.ts`

**Usage:**
```typescript
const { markets, loading, error } = useMarketsData({
  chain: 'all',
  tab: 'top50',
  searchTerm: '',
  quoteAsset: 'all',
  // ... other filters
})
```

**Features:**
- Uses React Query for caching and auto-refetching
- Client-side filtering (search, sort, etc.)
- 10s staleTime, 30s refetchInterval
- `keepPreviousData: true` prevents flicker

**Architecture Notes:**
- All Markets data comes from this hook (no scattered fetch calls)
- Markets data is cached server-side (marketsCache) and client-side (React Query)

### `useKlines`

**Location:** `hooks/useKlines.ts`

**Usage:**
```typescript
const { klines, isLoading, isError } = useKlines({
  marketId: 'ethereum:0x123...:USDT',
  interval: '1h',
  limit: 200,
})
```

**Features:**
- Uses React Query for caching and auto-refetching
- 20s staleTime, 20s refetchInterval
- `keepPreviousData: true` prevents flicker
- Works with 2-tier system (external OHLC + tick-based)

**Architecture Notes:**
- All chart data comes from this hook (no scattered fetch calls)
- Klines use a 2-tier system (external provider OR tick-based)
- Klines data is cached server-side (klinesCache) and client-side (React Query)

---

## Component Usage

### Markets Page
- Uses `useMarketsData` hook
- No direct fetch calls
- Client-side filtering and sorting

### Charts (MarketChart, TokenChart)
- `MarketChart` uses `useKlines` hook with `marketId` prop
- No direct fetch calls to external APIs
- Automatically uses 2-tier system (external OHLC or tick-based)

### Trade Page
- Uses `useMarketsData` for market list
- Uses `MarketChart` with `marketId` for charts
- All data comes from hooks

---

## Legacy Endpoints (Deprecated)

The following endpoints are deprecated and redirect to new endpoints:

- `/api/markets/multi-chain` → `/api/markets/top-50`
- `/api/markets/hot` → `/api/markets/top-50`
- `/api/markets/top-tokens` → `/api/markets/top-50`
- `/api/markets/candles` → `/api/markets/klines`
- `/api/markets/candles/latest` → `/api/markets/klines?limit=1`
- `/api/markets/[symbol]/klines` → `/api/markets/klines?marketId=...`

---

## Key Files

### Services
- `lib/services/marketDataSource.ts` - Fetches markets from DexScreener, feeds tick store
- `lib/services/klineDataSource.ts` - 2-tier klines fetching (external OHLC + tick-based)

### Cache
- `lib/cache/marketsCache.ts` - Markets cache (60s TTL)
- `lib/cache/klinesCache.ts` - Klines cache (20s TTL)

### Klines Infrastructure
- `lib/klines/tickStore.ts` - Stores price ticks per market
- `lib/klines/computeKlinesFromTicks.ts` - Builds OHLC from ticks

### API Routes
- `app/api/markets/top-50/route.ts` - Single canonical markets endpoint
- `app/api/markets/klines/route.ts` - Single canonical klines endpoint (2-tier)

### Hooks
- `hooks/useMarketsData.ts` - React Query hook for markets
- `hooks/useKlines.ts` - React Query hook for klines

### Types
- `types/markets.ts` - MarketRow, MarketsResponse
- `types/klines.ts` - Kline, KlineInterval, KlineResponse

---

## Performance Optimizations

1. **Server-Side Caching**: 60s for markets, 20s for klines
2. **Client-Side Caching**: React Query with appropriate staleTime
3. **Background Refresh**: Stale data returned immediately, refresh happens in background
4. **No Empty Screens**: Always returns data (even if stale)
5. **Parallel Fetching**: All chains fetched in parallel for "all" chain filter
6. **Tick Store Pruning**: Old ticks (>48h) automatically pruned to prevent memory leaks

---

## Future Enhancements

1. **WebSocket Updates**: Real-time price updates could feed tick store
2. **Market Registry**: Better symbol extraction from marketId for external providers
3. **Volume-Based Tick Weighting**: Improve tick-based klines with volume data
4. **Historical Tick Storage**: Persist ticks to database for longer history

---

## Migration Notes

### For Developers

**Before:**
```typescript
// ❌ Don't do this
const res = await fetch('/api/markets/pairs')
const data = await res.json()

// ❌ Don't do this
const res = await fetch(`/api/markets/${symbol}/klines`)
const klines = await res.json()
```

**After:**
```typescript
// ✅ Do this
const { markets, loading } = useMarketsData({ chain: 'all', tab: 'top50' })

// ✅ Do this
const { klines, isLoading } = useKlines({ marketId: 'ethereum:0x123...:USDT', interval: '1h' })
```

### For Components

**Before:**
```typescript
// ❌ Don't use symbol prop
<MarketChart symbol="BTC/USDT" />
```

**After:**
```typescript
// ✅ Use marketId prop
<MarketChart marketId="ethereum:0x123...:USDT" />
```

---

## Summary

- ✅ Single canonical endpoints: `/api/markets/top-50` and `/api/markets/klines`
- ✅ 2-tier klines system: External OHLC for majors, tick-based for all others
- ✅ Comprehensive caching: Server-side (marketsCache, klinesCache) + client-side (React Query)
- ✅ No direct external API calls from components
- ✅ All data comes from hooks: `useMarketsData` and `useKlines`
- ✅ Legacy endpoints deprecated and redirect to new endpoints
- ✅ Charts work for ALL markets (majors + shitcoins)


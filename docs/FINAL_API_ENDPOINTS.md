# Final Official API Endpoints

## Overview

After full API consolidation and cleanup, the app now uses exactly **TWO** canonical endpoints for market data.

---

## ✅ Official Market Data Endpoints

### 1. Markets Endpoint (Cached, Stable, Fast)
```
GET /api/markets/top-50?chain={chain}&tab={tab}
```

**Purpose**: Returns market list for Markets page

**Query Parameters**:
- `chain`: `"all" | "ethereum" | "bsc" | "arbitrum" | "solana" | "base" | "optimism" | "polygon" | "zksync"` (default: `"all"`)
- `tab`: `"top50" | "gainers" | "losers" | "new"` (default: `"top50"`)

**Response**:
```typescript
{
  markets: MarketRow[],
  total: number,
  cached: boolean,
  stale?: boolean,
  error?: string,
  timestamp: number
}
```

**Features**:
- ✅ 60s cache TTL
- ✅ Stale data fallback (never empty)
- ✅ Background refresh
- ✅ Parallel batch fetching
- ✅ Best pair selection (liquidity + volume)

**Source**: `lib/services/marketDataSource.ts` (DexScreener)

**Frontend Hook**: `useMarketsData()`

---

### 2. Klines Endpoint (Cached, Stable, Fast)
```
GET /api/markets/klines?symbol={symbol}&interval={interval}&limit={limit}
```

**Purpose**: Returns OHLC data for charts

**Query Parameters**:
- `symbol`: string (e.g., `"BTCUSDT"` or `"BTC/USDT"`)
- `interval`: `"1m" | "5m" | "15m" | "1h" | "4h" | "1d"` (default: `"1m"`)
- `limit`: number (default: `200`, max: `1000`)

**Response**:
```typescript
{
  symbol: string,
  interval: string,
  klines: Kline[],
  cached: boolean,
  stale?: boolean,
  timestamp: number
}
```

**Features**:
- ✅ 20s cache TTL
- ✅ Stale data fallback
- ✅ Background refresh
- ✅ Real OHLC from Binance/Bybit

**Source**: `lib/services/klineDataSource.ts` (Binance/Bybit)

**Frontend Hook**: `useKlines()`

---

## 📋 Other Endpoints (Not Markets/Klines)

### Trading Endpoints:
- `/api/markets/orderbook` → Orderbook data (Binance or simulated)
- `/api/markets/trades` → Recent trades (Binance or simulated)
- `/api/markets/token` → Token detail data

### Perpetuals:
- `/api/perps/*` → Perpetuals markets and positions

### Health Checks:
- `/api/health` → Basic health check
- `/api/health/markets` → Markets cache health check

---

## ❌ Deprecated Endpoints (Redirect to New Endpoints)

All these endpoints redirect to `/api/markets/top-50`:

- `/api/markets` → Redirects to `/api/markets/top-50`
- `/api/markets/multi-chain` → Redirects to `/api/markets/top-50`
- `/api/markets/stats` → Redirects to `/api/markets/top-50`
- `/api/markets/top-tokens` → Redirects to `/api/markets/top-50`
- `/api/markets/hot` → Redirects to `/api/markets/top-50`
- `/api/markets/[symbol]/klines` → Redirects to `/api/markets/klines`

**Note**: These are kept for backward compatibility but should not be used in new code.

---

## 🎯 Frontend Hooks

### Official Hooks (Use These):
- ✅ `useMarketsData()` → Fetches from `/api/markets/top-50`
- ✅ `useKlines()` → Fetches from `/api/markets/klines`
- ✅ `useOrderbook()` → Fetches from `/api/markets/orderbook`
- ✅ `useTrades()` → Fetches from `/api/markets/trades`

### Deprecated Hooks (Do Not Use):
- ❌ Any hook calling old market endpoints
- ❌ `useChartData` (if it generated fake candles)
- ❌ `useWebSocketKlines` (use `useKlines` with polling)

---

## 📝 Key Principles

1. **Single Source of Truth**: One endpoint per data type
2. **Cached & Stable**: Always returns data (stale fallback)
3. **Fast**: Cached responses (< 50ms)
4. **Type-Safe**: Single `MarketRow` and `Kline` definitions
5. **No Static Lists**: Markets list is fully driven by API

---

## ✅ Verification

- ✅ Markets page uses only `/api/markets/top-50`
- ✅ Token page uses only `/api/markets/klines`
- ✅ No static token lists in Markets components
- ✅ No direct DexScreener calls outside `marketDataSource`
- ✅ No direct Binance/Bybit calls outside `klineDataSource`

---

**Last Updated**: 2024-01-XX
**Status**: Production Ready


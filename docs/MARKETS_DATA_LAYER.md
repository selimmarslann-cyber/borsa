# Markets Data Layer Architecture

## Overview

The Markets data layer has been redesigned as a **single, stable, cached API endpoint** that the frontend can trust 100%. This architecture solves critical issues with disappearing tokens, empty tables, and unreliable data fetching.

## Architecture Components

### 1. Canonical Types (`types/markets.ts`)

- **MarketRow**: Single source of truth for market data structure
- **MarketChain**: Supported chain filter values
- **MarketTab**: Market view tabs (top50, gainers, losers, new)
- **MarketsResponse**: API response structure with metadata

### 2. In-Memory Cache (`lib/cache/marketsCache.ts`)

**Features:**
- TTL-based caching (default: 60 seconds)
- Cache key format: `${chain}:${tab}`
- Stale data fallback (never returns empty unless first time)
- Background refresh support

**How it fixes issues:**
- **Disappearing tokens**: Cache ensures stable data between requests
- **Empty tables**: Always returns last known good data on provider failure
- **Race conditions**: Single cache entry per chain+tab prevents duplicate fetches

### 3. Data Source Service (`lib/services/marketDataSource.ts`)

**Features:**
- Fetches from DexScreener API
- Normalizes data to MarketRow format
- Never throws - always returns `[]` on error
- Handles rate limiting and timeouts
- Deduplicates markets by symbol+chain

**How it fixes issues:**
- **Provider failures**: Graceful error handling, never crashes
- **Data inconsistency**: Normalization ensures consistent structure
- **Rate limits**: Limits concurrent requests and uses timeouts

### 4. API Endpoint (`app/api/markets/top-50/route.ts`)

**Endpoint:** `GET /api/markets/top-50`

**Query Parameters:**
- `chain`: "all" | "ethereum" | "bsc" | "arbitrum" | "solana" | "base" | "optimism" | "polygon" | "zksync"
- `tab`: "top50" | "gainers" | "losers" | "new"

**Response Structure:**
```typescript
{
  markets: MarketRow[],
  total: number,
  stale?: boolean,        // true if serving cached data
  cached?: boolean,        // true if from cache
  error?: string,         // error message if stale
  timestamp?: number       // Unix timestamp
}
```

**Behavior:**
1. **Cache HIT (fresh)**: Returns cached data immediately
2. **Cache MISS/STALE**: 
   - Returns stale cache immediately (if available)
   - Triggers background refresh (non-blocking)
3. **First Request**: Fetches synchronously, caches result
4. **Provider Failure**: Returns last known good data with `stale: true`

**How it fixes issues:**
- **"Only first fetch is correct"**: Cache ensures consistent data
- **Slow responses**: Background refresh doesn't block responses
- **Empty arrays**: Never returns empty unless first time + all providers failed

## How This Fixes Previous Issues

### 1. Disappearing Tokens
**Problem**: Tokens would appear and disappear between requests.

**Solution**: 
- Cache stores last successful payload
- Frontend always receives stable data
- Background refresh updates cache without affecting current response

### 2. Sometimes Empty Tables
**Problem**: API would sometimes return empty arrays.

**Solution**:
- Cache always returns last known good data
- Empty arrays only returned on first request + all providers failed
- `stale: true` flag indicates cached data

### 3. "Only First Fetch is Correct"
**Problem**: Subsequent fetches would return different/inconsistent data.

**Solution**:
- Single cache entry per chain+tab
- Cache TTL prevents stale data from being served as fresh
- Background refresh updates cache without blocking

### 4. Slow Responses Due to Too Many Upstream Calls
**Problem**: Multiple API calls to external providers caused slow responses.

**Solution**:
- Cache serves responses in <1ms for fresh data
- Background refresh doesn't block responses
- Limits concurrent requests to prevent rate limiting

## Frontend Integration

The frontend (`app/markets/page.tsx`) has been updated to:
- Use new `/api/markets/top-50` endpoint
- Handle `stale` flag in response
- Map `MarketRow` to existing `Market` interface
- Preserve last known data on errors (doesn't clear on fetch failure)

## Error Handling Strategy

1. **Provider Failure**: Return cached data with `stale: true`
2. **Network Error**: Return cached data if available
3. **First Request Failure**: Return empty array with error message
4. **Background Refresh Failure**: Log error, don't affect current response

## Cache Strategy

- **TTL**: 60 seconds (configurable)
- **Stale Fallback**: Always return stale data if available
- **Background Refresh**: Non-blocking, updates cache for next request
- **Cache Key**: `${chain}:${tab}` ensures isolation

## Future Enhancements

1. **Database Persistence**: Store cache in PostgreSQL for multi-instance deployments
2. **Redis Cache**: Use Redis for distributed caching
3. **WebSocket Updates**: Push real-time updates to frontend
4. **Multiple Providers**: Add CoinGecko as secondary provider
5. **Rate Limiting**: Implement per-IP rate limiting
6. **Metrics**: Add Prometheus metrics for cache hit rate, response times

## Testing Checklist

- [x] Cache returns fresh data immediately
- [x] Stale data returned on provider failure
- [x] Empty array only on first request + all providers failed
- [x] Background refresh doesn't block responses
- [x] Frontend handles `stale` flag correctly
- [x] No disappearing tokens between requests
- [x] Consistent data structure across all responses


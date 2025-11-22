# Token & Pool Registry Overview

**Top 100 Token + Pool Registry Integration**  
**Last Updated:** 2024

---

## Overview

FAZ 24 implements a comprehensive token and pool registry system that:
- Aggregates top 100 tokens from CoinGecko
- Fetches DEX pool/pair data from DexScreener
- Provides a unified market view with pool information
- Maintains 100% non-custodial principles

---

## Architecture

### Registry Components

1. **TokenRegistry** (`lib/registry/TokenRegistry.ts`)
   - In-memory storage for top 100 tokens
   - Indexed by symbol and ID
   - Methods: `getTopTokens()`, `getTokenBySymbol()`, `getTokenById()`

2. **PoolRegistry** (`lib/registry/PoolRegistry.ts`)
   - In-memory storage for DEX pools/pairs
   - Indexed by token symbol, chain ID, and pool ID
   - Methods: `getPoolsByToken()`, `getBestPoolForToken()`, `getPoolsByChain()`

3. **External Clients**
   - **CoingeckoClient** - Fetches top 100 tokens
   - **DexScreenerClient** - Fetches pool/pair data

4. **Sync Script** (`lib/registry/syncTopTokens.ts`)
   - Fetches tokens from CoinGecko
   - Fetches pools from DexScreener
   - Updates both registries

---

## Data Models

### TokenEntry

```typescript
interface TokenEntry {
  id: string                    // CoinGecko ID (e.g., "bitcoin")
  symbol: string               // Token symbol (e.g., "BTC")
  name: string                 // Token name
  chains: Array<{
    chainId: number
    address: string | null     // null if native token
  }>
  logoUrl?: string
  marketCap?: number
  rank?: number
  priceUsd?: number
  priceChange24h?: number
}
```

### PoolEntry

```typescript
interface PoolEntry {
  id: string
  chainId: number
  dexName: string              // e.g., "uniswap-v2"
  pairAddress: string
  baseToken: {
    symbol: string
    address: string
    decimals: number
  }
  quoteToken: {
    symbol: string
    address: string
    decimals: number
  }
  liquidityUsd?: number
  volume24hUsd?: number
  feeTierBps?: number
  price?: number
  priceChange24h?: number
}
```

---

## API Endpoints

### Sync Tokens

**Manual Sync:**
```bash
npm run sync:tokens
```

**API Sync:**
```
POST /api/sync
```

### Get Markets

```
GET /api/markets?chain=ethereum&filter=gainers
```

**Response:**
```json
{
  "markets": [
    {
      "symbol": "BTC/USDT",
      "name": "Bitcoin",
      "rank": 1,
      "logoUrl": "https://...",
      "price": 70000,
      "priceChange24h": -1.2,
      "volume24h": 50000000,
      "liquidityUsd": 100000000,
      "bestDexName": "uniswap-v2",
      "bestPoolAddress": "0x...",
      "chainId": 1,
      "riskScore": 90,
      "riskLevel": "low"
    }
  ]
}
```

### Get Market Detail

```
GET /api/market/[symbol]
```

**Response:**
```json
{
  "symbol": "BTC",
  "name": "Bitcoin",
  "token": { ... },
  "pools": [ ... ],
  "bestPool": { ... },
  "price": 70000,
  "change24h": -1.2,
  "volume24h": 50000000,
  "liquidityUsd": 100000000,
  "riskScore": 90,
  "riskLevel": "low"
}
```

---

## Usage

### Initialize Registry

1. **Manual Sync:**
   ```bash
   npm run sync:tokens
   ```

2. **Lazy Init (Auto):**
   - Registry auto-initializes on first `/api/markets` call
   - Returns 503 if empty, triggers async initialization

3. **API Sync:**
   ```bash
   curl -X POST http://localhost:3000/api/sync
   ```

### Query Registry

```typescript
import { tokenRegistry, poolRegistry } from '@/lib/registry'

// Get top 100 tokens
const tokens = tokenRegistry.getTopTokens(100)

// Get token by symbol
const token = tokenRegistry.getTokenBySymbol('BTC')

// Get pools for token
const pools = poolRegistry.getPoolsByToken('BTC')

// Get best pool (highest liquidity)
const bestPool = poolRegistry.getBestPoolForToken('BTC')
```

---

## UI Integration

### MarketsPage

**New Columns:**
- **DEX** - Best DEX name (e.g., "uniswap-v2")
- **Liquidity** - Total liquidity in USD
- **Token Logo** - Token logo from CoinGecko

**Display:**
- Token logo + symbol + name
- Price, 24h change, volume
- Best DEX, liquidity
- Risk badge

### TokenDetailPage

**New Section:**
- **Top Pools** table
  - DEX name
  - Chain
  - Pair (base/quote)
  - Liquidity
  - 24h Volume
  - Pool address (clickable link to explorer)

**Display:**
- Token logo (large)
- Price chart
- Risk assessment
- Top 10 pools sorted by liquidity

---

## Performance & Cache

### Current Implementation

- **In-Memory Storage:** Fast access, no database needed
- **Lazy Initialization:** Auto-sync on first API call
- **Mock Fallback:** Returns mock data if API fails

### Future Improvements

1. **Redis Cache:**
   - Cache registry data
   - TTL: 30 minutes
   - Auto-refresh via cron job

2. **Cron Job:**
   - Run `syncTopTokensAndPools()` every 10-30 minutes
   - Keep registry fresh

3. **Incremental Updates:**
   - Only sync changed tokens
   - Update pools selectively

---

## Non-Custodial Compliance ✅

**Verified:**
- ✅ No user balances stored
- ✅ No deposit/withdraw functionality
- ✅ No KYC/AML code
- ✅ Read-only data aggregation
- ✅ Token metadata only (no custody)

---

## Testing

### Test Sync

```bash
npm run sync:tokens
```

Expected output:
```
Starting token and pool sync...
Fetching top 100 tokens from CoinGecko...
Fetched 100 tokens
TokenRegistry updated
Fetching pools for tokens...
Fetched 500 pools
PoolRegistry updated
✅ Sync completed successfully!
   Tokens: 100
   Pools: 500
```

### Test API

1. **Check if empty:**
   ```bash
   curl http://localhost:3000/api/markets
   ```
   Should return 503 if empty

2. **Sync data:**
   ```bash
   curl -X POST http://localhost:3000/api/sync
   ```

3. **Get markets:**
   ```bash
   curl http://localhost:3000/api/markets
   ```
   Should return markets array

4. **Get token detail:**
   ```bash
   curl http://localhost:3000/api/market/BTC
   ```
   Should return token + pools data

---

## File Structure

```
lib/registry/
  ├── types.ts              # TokenEntry, PoolEntry, MarketEntry
  ├── TokenRegistry.ts      # Token storage and queries
  ├── PoolRegistry.ts       # Pool storage and queries
  ├── syncTopTokens.ts      # Sync script
  ├── init.ts               # Lazy initialization
  ├── index.ts              # Exports
  └── external/
      ├── CoingeckoClient.ts    # CoinGecko API client
      └── DexScreenerClient.ts  # DexScreener API client

app/api/
  ├── markets/route.ts      # Market list (uses registry)
  ├── market/[symbol]/route.ts  # Market detail (uses registry)
  └── sync/route.ts         # Manual sync endpoint
```

---

## Next Steps

1. **Production Deployment:**
   - Set up cron job for auto-sync
   - Add Redis cache
   - Monitor API rate limits

2. **Enhancements:**
   - Add more DEX sources
   - Support more chains
   - Add price history caching
   - Add pool analytics

3. **Performance:**
   - Incremental updates
   - Background sync
   - Response caching

---

**Last Updated:** 2024  
**Status:** FAZ 24 Complete ✅


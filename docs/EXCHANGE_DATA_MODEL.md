# AntiCEX - Exchange Data Model

**Production-Ready Data Structures**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunda kullanılan core data model'lerini tanımlar. Tüm market, trade, order ve orderbook yapıları bu modellere dayanır.

---

## 1. Market Model

### TypeScript Interface

```typescript
interface MarketMetadata {
  id: string                    // Unique market ID (UUID recommended)
  symbol: string                // Trading pair (e.g., "NOP/USDT")
  base_symbol: string           // Base asset (e.g., "NOP")
  quote_symbol: string          // Quote asset (e.g., "USDT")
  name: string                  // Display name
  logo?: string                 // Logo URL (optional)
  status: MarketStatus          // Market status: 'active' | 'disabled' | 'maintenance'
  active: boolean               // Deprecated: use status === 'active'
  created_at?: Date             // Creation timestamp
  updated_at?: Date             // Last update timestamp
}
```

### Market Status

```typescript
type MarketStatus = 'active' | 'disabled' | 'maintenance'
```

- **`active`**: Market açık ve trading'e hazır
- **`disabled`**: Market geçici olarak devre dışı
- **`maintenance`**: Market bakım modunda

### Fields Description

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique identifier (UUID recommended) |
| `symbol` | string | Yes | Trading pair symbol (e.g., "NOP/USDT") |
| `base_symbol` | string | Yes | Base asset symbol |
| `quote_symbol` | string | Yes | Quote asset symbol (usually USDT) |
| `name` | string | Yes | Human-readable name |
| `logo` | string | No | Logo image URL |
| `status` | MarketStatus | Yes | Current market status |
| `active` | boolean | Yes | Legacy field (use `status` instead) |
| `created_at` | Date | No | Market creation timestamp |
| `updated_at` | Date | No | Last update timestamp |

### Example

```json
{
  "id": "market-1234567890-abc123",
  "symbol": "NOP/USDT",
  "base_symbol": "NOP",
  "quote_symbol": "USDT",
  "name": "Noop Token",
  "status": "active",
  "active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

---

## 2. Trade Model

### TypeScript Interface

```typescript
interface Trade {
  id: string                    // Unique trade ID (UUID recommended)
  market_id: string             // Reference to Market.id
  market_symbol: string         // Market symbol (denormalized for performance)
  price: number                 // Execution price (in quote currency)
  quantity: number              // Trade quantity (in base currency)
  side: 'buy' | 'sell'          // Trade side
  timestamp: Date               // Execution timestamp (backward compatibility)
  executed_at: Date             // Execution timestamp (production field)
}
```

### Fields Description

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique trade identifier |
| `market_id` | string | Yes | Reference to Market.id |
| `market_symbol` | string | Yes | Market symbol (denormalized for query performance) |
| `price` | number | Yes | Execution price in quote currency |
| `quantity` | number | Yes | Trade quantity in base currency |
| `side` | 'buy' \| 'sell' | Yes | Trade side |
| `timestamp` | Date | Yes | Execution timestamp (backward compatibility) |
| `executed_at` | Date | Yes | Execution timestamp (primary field) |

### Example

```json
{
  "id": "trade-1234567890-xyz789",
  "market_id": "market-1234567890-abc123",
  "market_symbol": "NOP/USDT",
  "price": 1.5234,
  "quantity": 10.5,
  "side": "buy",
  "timestamp": "2024-01-01T12:34:56Z",
  "executed_at": "2024-01-01T12:34:56Z"
}
```

---

## 3. Market Statistics (24h)

### TypeScript Interface

```typescript
interface MarketStats24h {
  id: string
  market_symbol: string
  base_symbol: string
  quote_symbol: string
  last_price: number
  open_24h: number
  price_change_abs: number
  price_change_pct: number
  high_24h: number
  low_24h: number
  volume_24h_base: number
  volume_24h_quote: number
  trades_24h: number
  updated_at: Date
}
```

Bu model, market'lerin 24 saatlik istatistiklerini cache'ler. Trades verisinden periyodik olarak hesaplanır.

---

## 4. Data Relationships

### Market → Trades

- **One-to-Many**: Bir market'in birden fazla trade'i olabilir
- **Reference**: `Trade.market_id` → `Market.id`
- **Denormalization**: `Trade.market_symbol` (query performance için)

### Market → MarketStats24h

- **One-to-One**: Her market'in bir 24h stats cache'i vardır
- **Reference**: `MarketStats24h.market_symbol` → `Market.symbol`

---

## 5. API Endpoints & Data Models

### Market Endpoints

#### `GET /api/markets/stats`
**Response:** `MarketWithStats[]`
- `MarketMetadata` + `MarketStats24h` (optional)

**Filters:**
- `tab`: 'gainers' | 'losers' | 'volume' | 'all'
- Market'leri `status === 'active'` olarak filtreler

**Data Source:**
- Markets: `db.getAllMarkets()` (filters by `active: true`)
- Stats: `db.getAllMarketStats()`

#### `GET /api/markets/[symbol]/klines`
**Response:** `Kline[]`
- OHLC/Kline data for chart display
- Calculated from `Trade[]` data

**Data Source:**
- Trades: `db.getTrades(marketSymbol)`
- Calculation: `computeKlinesFromTrades()`

#### `GET /api/markets/[symbol]/orderbook`
**Response:** `Orderbook`
- Currently returns demo data
- **Future:** Will come from `Order` entities

**Data Source:**
- Demo: Generated from `MarketStats.last_price`
- **Future:** `db.getOrderbook(marketId)`

#### `GET /api/markets/[symbol]/trades`
**Response:** `Trade[]`
- Recent trades for a market

**Data Source:**
- `db.getTrades(marketSymbol, limit)`

---

## 6. Future Models (Not Yet Implemented)

### Order Model

```typescript
interface Order {
  id: string                    // Unique order ID
  market_id: string             // Reference to Market.id
  user_id: string               // Reference to User.id
  type: 'limit' | 'market'      // Order type
  side: 'buy' | 'sell'          // Order side
  price?: number                // Limit price (required for limit orders)
  quantity: number              // Order quantity
  filled_quantity: number       // Already filled quantity
  status: 'pending' | 'partial' | 'filled' | 'cancelled'
  created_at: Date
  updated_at: Date
  executed_at?: Date
}
```

**Usage:**
- Orderbook will be generated from pending `Order[]`
- User orders endpoint: `GET /api/orders/user`
- Order submission: `POST /api/orders`

### Orderbook Model

```typescript
interface Orderbook {
  market_id: string
  bids: OrderbookEntry[]        // Buy orders (sorted desc by price)
  asks: OrderbookEntry[]        // Sell orders (sorted asc by price)
  updated_at: Date
}
```

**Data Source:**
- Generated from `Order[]` where `status === 'pending'`
- Real-time updates via WebSocket

---

## 7. Database Schema (Production)

### Markets Table

```sql
CREATE TABLE markets (
  id VARCHAR(255) PRIMARY KEY,
  symbol VARCHAR(50) UNIQUE NOT NULL,
  base_symbol VARCHAR(20) NOT NULL,
  quote_symbol VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  logo VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_symbol (symbol),
  INDEX idx_status (status)
);
```

### Trades Table

```sql
CREATE TABLE trades (
  id VARCHAR(255) PRIMARY KEY,
  market_id VARCHAR(255) NOT NULL,
  market_symbol VARCHAR(50) NOT NULL,
  price DECIMAL(30, 8) NOT NULL,
  quantity DECIMAL(30, 8) NOT NULL,
  side ENUM('buy', 'sell') NOT NULL,
  executed_at TIMESTAMP NOT NULL,
  INDEX idx_market_id (market_id),
  INDEX idx_market_symbol (market_symbol),
  INDEX idx_executed_at (executed_at),
  FOREIGN KEY (market_id) REFERENCES markets(id)
);
```

### Market Stats Table (Cache)

```sql
CREATE TABLE market_stats_24h (
  id VARCHAR(255) PRIMARY KEY,
  market_symbol VARCHAR(50) UNIQUE NOT NULL,
  base_symbol VARCHAR(20) NOT NULL,
  quote_symbol VARCHAR(20) NOT NULL,
  last_price DECIMAL(30, 8) NOT NULL,
  open_24h DECIMAL(30, 8) NOT NULL,
  price_change_abs DECIMAL(30, 8) NOT NULL,
  price_change_pct DECIMAL(10, 4) NOT NULL,
  high_24h DECIMAL(30, 8) NOT NULL,
  low_24h DECIMAL(30, 8) NOT NULL,
  volume_24h_base DECIMAL(30, 8) NOT NULL,
  volume_24h_quote DECIMAL(30, 8) NOT NULL,
  trades_24h INT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_market_symbol (market_symbol)
);
```

---

## 8. Seed Data

### Demo Markets

Seed script (`scripts/seed-demo-data.ts`) oluşturur:

1. **NOP/USDT** - Noop Token
2. **ABC/USDT** - ABC Token
3. **TEST/USDT** - Test Token
4. **BTC/USDT** - Bitcoin
5. **ETH/USDT** - Ethereum

### Demo Trades

Her market için son 24 saate yayılmış 500 adet fake trade oluşturulur:
- Random walk price model
- Random quantity (0.1 - 10)
- Random buy/sell side

**Command:**
```bash
npm run seed
```

---

## 9. Data Flow

### Market Stats Calculation

```
Trades (last 24h)
  ↓
calculate24hStats()
  ↓
MarketStats24h (cache)
  ↓
API Response
```

**Background Job:**
- Runs every minute: `scripts/recompute-24h-stats.ts`
- Recalculates stats from trades
- Updates cache table

### Kline/OHLC Calculation

```
Trades (filtered by market + time range)
  ↓
computeKlinesFromTrades(interval)
  ↓
Kline[] (candles)
  ↓
Chart Display
```

**Intervals Supported:**
- 1m, 3m, 5m, 15m, 30m
- 1h, 2h, 4h, 6h, 8h, 12h
- 1d

---

## 10. Query Patterns

### Get Active Markets

```typescript
const markets = db.getAllMarkets().filter(m => m.status === 'active')
```

### Get Market by ID

```typescript
// Future: db.getMarketById(marketId)
// Currently: db.getMarket(symbol)
```

### Get Trades for Market

```typescript
const trades = db.getTrades(marketSymbol, since)
```

### Get 24h Stats

```typescript
const stats = db.getMarketStats(marketSymbol)
```

---

## 11. Best Practices

### ✅ DO

- Always use `market_id` for references (not symbol)
- Keep `market_symbol` denormalized for query performance
- Cache `MarketStats24h` (don't calculate on every request)
- Use UUIDs for IDs in production
- Index `market_id`, `executed_at` in trades table

### ❌ DON'T

- Don't use symbol as primary key (use id)
- Don't query trades without time filters for stats
- Don't store calculated stats without caching
- Don't use floats for prices (use DECIMAL)

---

## 12. Migration Notes

### Current Implementation (In-Memory)

- Uses `Map<string, MarketMetadata>` for markets
- Uses `Trade[]` array for trades
- No persistence (data lost on restart)

### Production Migration

1. **Database Setup:**
   - Choose: PostgreSQL, MongoDB, or other
   - Create tables using SQL schema above
   - Set up connection pooling

2. **Update `lib/db.ts`:**
   - Replace in-memory stores with DB queries
   - Add connection handling
   - Add transaction support

3. **Update Seed Script:**
   - Use database insert operations
   - Add migration scripts

4. **Add Indexes:**
   - `markets.symbol`
   - `trades.market_id`
   - `trades.executed_at`

---

## Resources

- **Type Definitions:** `types/market.ts`, `types/exchange.ts`
- **Database Layer:** `lib/db.ts`
- **Seed Script:** `scripts/seed-demo-data.ts`
- **OHLC Calculation:** `lib/ohlc.ts`
- **Stats Recompute:** `scripts/recompute-24h-stats.ts`

---

**Last Updated:** 2024  
**Version:** 1.0


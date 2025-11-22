# AntiCEX - Exchange Architecture Overview

**Son Güncelleme:** 2024  
**Proje Durumu:** Demo/Akademik - Production için hazır değil  
**Hedef:** Binance-style non-custodial exchange trading interface

---

## 1. Teknoloji Stack'i

### Frontend Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript 5.3.3
- **Styling:** Tailwind CSS 3.4.0
- **Charts:** lightweight-charts 4.1.3
- **Date Utilities:** date-fns 3.0.0
- **Validation:** zod 3.22.4

### State Management
- **Yaklaşım:** Local component state (React hooks)
- **Kullanılan:** `useState`, `useEffect` ile manuel data fetching
- **NOT:** Redux, Zustand, RTK Query veya SWR kullanılmıyor
- **Durum:** Her component kendi state'ini yönetiyor, merkezi state yok

### API Katmanı
- **Pattern:** Next.js API Routes (App Router)
- **Yapı:** RESTful endpoints
- **NOT:** tRPC, GraphQL veya başka bir API framework yok
- **Lokasyon:** `app/api/` klasöründe route handler'lar

### Veri Katmanı
- **Mevcut:** In-memory database (demo amaçlı)
- **Lokasyon:** `lib/db.ts`
- **Veri Yapısı:**
  - `Map<string, MarketStats24h>` - Market stats storage
  - `Trade[]` - Trades array
  - `Map<string, MarketMetadata>` - Markets metadata
- **Production:** PostgreSQL, MongoDB veya başka bir DB ile değiştirilmeli

### Build Tools
- **Runtime:** tsx 4.7.0 (TypeScript execution)
- **Linting:** ESLint + eslint-config-next
- **PostCSS:** Autoprefixer ile Tailwind preprocessing

---

## 2. Proje Yapısı (Dizin Hiyerarşisi)

```
anticex/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── markets/
│   │   │   ├── stats/route.ts   # Market statistics API
│   │   │   └── [symbol]/        # Dynamic market routes
│   │   │       ├── klines/      # OHLC/Kline data
│   │   │       ├── orderbook/   # Orderbook data
│   │   │       └── trades/      # Recent trades
│   │   ├── seed/route.ts        # Demo data seeding endpoint
│   │   └── recompute-stats/     # Stats recomputation trigger
│   ├── trade/
│   │   └── page.tsx             # Main trading interface page
│   ├── layout.tsx               # Root layout wrapper
│   ├── page.tsx                 # Home page (redirects to /trade)
│   └── globals.css              # Global styles & Tailwind imports
│
├── components/                   # React components (presentational)
│   ├── MarketList.tsx           # Market list with tabs (Gainers/Losers/Volume/All)
│   ├── MarketStatsBadge.tsx     # Price + % change display
│   ├── MarketChart.tsx          # TradingView-style candlestick chart
│   ├── OrderForm.tsx            # Limit/Market order form
│   ├── Orderbook.tsx            # Orderbook display (bids/asks)
│   └── TradesList.tsx           # Recent trades list
│
├── lib/                          # Business logic & utilities
│   ├── db.ts                    # In-memory database abstraction
│   └── ohlc.ts                  # OHLC/Kline calculation utilities
│
├── types/                        # TypeScript type definitions
│   └── market.ts                # Market, Trade, Kline, Orderbook types
│
├── scripts/                      # Utility scripts
│   ├── seed-demo-data.ts        # Demo data population script
│   └── recompute-24h-stats.ts   # 24h stats recomputation job
│
├── docs/                         # Documentation (yeni eklenen)
│   └── EXCHANGE_ARCH_OVERVIEW.md
│
└── Config files
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.js       # Theme configuration
    ├── next.config.js
    ├── postcss.config.js
    └── .eslintrc.json
```

---

## 3. Theme & UI Sistemi

### Theme Configuration
- **Lokasyon:** `tailwind.config.js`
- **Yaklaşım:** Design tokens (Binance-style dark theme)
- **Renk Sistemi:**

```javascript
// Backgrounds
bg-main: #020617          // Main app background
bg-surface: #050814       // Card/panel backgrounds
bg-surfaceSoft: #0B1020   // Hover states

// Borders
border-subtle: #1F2937    // Subtle borders

// Text
text-primary: #F9FAFB     // Primary text
text-muted: #9CA3AF       // Secondary/muted text

// Accents
accent-primary: #22C55E   // Green (gains, buy orders)
accent-soft: rgba(34, 197, 94, 0.16)  // Soft green background
danger: #EF4444           // Red (losses, sell orders)
danger-soft: rgba(239, 68, 68, 0.12)  // Soft red background
```

### UI Component'leri
- **Lokasyon:** `components/` klasörü
- **Yapı:** Her component kendi dosyasında, reusable yapıda
- **Stil:** Tailwind utility classes, no CSS-in-JS
- **Tema:** Binance-inspired design patterns

**Mevcut Component'ler:**
1. **MarketList** - Sol sidebar'da market listesi + tab navigation
2. **MarketStatsBadge** - Fiyat ve % değişim gösterimi
3. **MarketChart** - Candlestick chart (lightweight-charts wrapper)
4. **OrderForm** - Limit/Market order input formu
5. **Orderbook** - Bids/Asks derinlik görselleştirmesi
6. **TradesList** - Son işlemler listesi

**NOT:** Shared UI component library yok (Button, Card, Table vb. her component içinde inline)

---

## 4. Trade & Market Yapıları

### API Endpoints

#### Market Statistics
```
GET /api/markets/stats?tab={gainers|losers|volume|all}
```
- **Açıklama:** Market listelerini filtreler (gainers, losers, volume, all)
- **Response:** `{ tab, markets: MarketWithStats[], count }`
- **Lokasyon:** `app/api/markets/stats/route.ts`

#### Market Data
```
GET /api/markets/[symbol]/klines?interval={1m|5m|1h|...}&limit={number}
```
- **Açıklama:** OHLC/Kline verisi (chart için)
- **Response:** `Kline[]`
- **Lokasyon:** `app/api/markets/[symbol]/klines/route.ts`

```
GET /api/markets/[symbol]/orderbook
```
- **Açıklama:** Orderbook data (bids/asks)
- **Response:** `Orderbook { bids, asks }`
- **Lokasyon:** `app/api/markets/[symbol]/orderbook/route.ts`
- **NOT:** Şu an demo data generate ediyor, gerçek orderbook yok

```
GET /api/markets/[symbol]/trades?limit={number}
```
- **Açıklama:** Son işlemler
- **Response:** `Trade[]`
- **Lokasyon:** `app/api/markets/[symbol]/trades/route.ts`

### Veri Modelleri

#### `MarketStats24h`
```typescript
interface MarketStats24h {
  id: string
  market_symbol: string          // "NOP/USDT"
  base_symbol: string            // "NOP"
  quote_symbol: string           // "USDT"
  last_price: number
  open_24h: number
  price_change_abs: number
  price_change_pct: number       // Percentage change
  high_24h: number
  low_24h: number
  volume_24h_base: number
  volume_24h_quote: number       // USDT volume
  trades_24h: number
  updated_at: Date
}
```

#### `Trade`
```typescript
interface Trade {
  id: string
  market_symbol: string
  price: number
  quantity: number
  timestamp: Date
  side: 'buy' | 'sell'
}
```

#### `Kline` (OHLC)
```typescript
interface Kline {
  t: number              // timestamp (milliseconds)
  o: number              // open
  h: number              // high
  l: number              // low
  c: number              // close
  volume_base: number
  volume_quote: number
}
```

#### `Orderbook`
```typescript
interface Orderbook {
  bids: OrderbookEntry[]  // Buy orders (below price)
  asks: OrderbookEntry[]  // Sell orders (above price)
}

interface OrderbookEntry {
  price: number
  amount: number
  total?: number          // Cumulative total
}
```

### Veri Hesaplama

#### OHLC Calculation
- **Lokasyon:** `lib/ohlc.ts`
- **Fonksiyon:** `computeKlinesFromTrades(trades, interval, startTime, endTime)`
- **Yaklaşım:** Trade verilerinden OHLC candle'ları hesaplıyor
- **Interval'lar:** 1m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d

#### 24h Stats Calculation
- **Lokasyon:** `lib/ohlc.ts`
- **Fonksiyon:** `calculate24hStats(marketSymbol, trades)`
- **Yaklaşım:** Son 24 saatlik trades'den market stats hesaplıyor
- **Kullanım:** Background job ile periyodik güncelleme

---

## 5. Backend & Veri Katmanı

### Veri Depolama

#### Mevcut: In-Memory Database
- **Lokasyon:** `lib/db.ts`
- **Yapı:** TypeScript Map ve Array'ler
- **Storage:**
  ```typescript
  marketStatsStore: Map<string, MarketStats24h>
  tradesStore: Trade[]
  marketsStore: Map<string, MarketMetadata>
  ```

#### API Interface
```typescript
export const db = {
  // Market Stats
  getMarketStats(symbol: string): MarketStats24h | undefined
  getAllMarketStats(): MarketStats24h[]
  upsertMarketStats(stats: MarketStats24h): void

  // Trades
  getTrades(marketSymbol?: string, since?: Date): Trade[]
  addTrade(trade: Trade): void

  // Markets
  getMarket(symbol: string): MarketMetadata | undefined
  getAllMarkets(): MarketMetadata[]
  upsertMarket(market: MarketMetadata): void
}
```

### Production İhtiyaçları

**Veritabanı:**
- PostgreSQL veya MongoDB tercih edilebilir
- Migration dosyaları oluşturulmalı
- Connection pooling gerekli

**Önerilen Tablolar/Koleksiyonlar:**
1. `markets` - Market metadata
2. `market_stats_24h` - 24h statistics (cache tablosu)
3. `trades` - Trade history (time-series)
4. `orders` - Order book (henüz yok)
5. `user_orders` - Kullanıcı emirleri (henüz yok)

### Background Jobs

**Mevcut:**
- `scripts/recompute-24h-stats.ts` - 24h stats recomputation
- `app/api/recompute-stats/route.ts` - API endpoint trigger

**Production Setup:**
```bash
# Cron example (her dakika)
* * * * * cd /path/to/anticex && npm run recompute-stats
```

Veya Vercel Cron ile:
```javascript
// vercel.json
{
  "crons": [{
    "path": "/api/recompute-stats",
    "schedule": "* * * * *"
  }]
}
```

---

## 6. Mevcut Trade Ekranı Yapısı

### Ana Trade Page
- **Lokasyon:** `app/trade/page.tsx`
- **Layout:** Binance-style 3 kolon

```
┌─────────────┬─────────────────────────────┬─────────────────┐
│   Left      │        Center               │      Right      │
│   (18%)     │        (47%)                │      (35%)      │
├─────────────┼─────────────────────────────┼─────────────────┤
│             │  Market Header              │                 │
│  Market     │  (Symbol + Stats Badge)     │  Order Form     │
│  List       │                             │  (Limit/Market) │
│  with Tabs  │  ┌─────────────────────┐   │                 │
│             │  │                     │   ├─────────────────┤
│  - Gainers  │  │    Chart            │   │                 │
│  - Losers   │  │    (lightweight-    │   │  Orderbook      │
│  - 24h Vol  │  │     charts)         │   │  (Bids/Asks)    │
│  - All      │  │                     │   │                 │
│             │  └─────────────────────┘   ├─────────────────┤
│             │                             │                 │
│             │  ┌─────────────────────┐   │  Recent Trades  │
│             │  │  Open Orders /      │   │  (Last 20)      │
│             │  │  Trade History      │   │                 │
│             │  └─────────────────────┘   │                 │
└─────────────┴─────────────────────────────┴─────────────────┘
```

### State Management (Trade Page)
```typescript
// Local state
const [selectedMarket, setSelectedMarket] = useState<string>('NOP/USDT')
const [marketStats, setMarketStats] = useState<MarketStats24h | null>(null)

// Data fetching
useEffect(() => {
  fetchMarketStats()  // Her 5 saniyede bir
  const interval = setInterval(fetchMarketStats, 5000)
}, [selectedMarket])
```

**NOT:** Global state yok, her component kendi data fetching'ini yapıyor

---

## 7. Eksikler & Production İhtiyaçları

### Kritik Eksikler

1. **Gerçek Veritabanı**
   - In-memory DB production'da çalışmaz
   - Migration sistem yok

2. **Authentication/Authorization**
   - User auth sistemi yok
   - Order submission için auth gerekli

3. **Real-time Updates**
   - WebSocket bağlantıları yok
   - Polling kullanılıyor (5-10 saniye aralıklarla)
   - Production'da WebSocket ile real-time orderbook/trades gerekli

4. **Order Execution**
   - Order form demo mode'da
   - Gerçek order submission/execution yok
   - Order matching engine yok

5. **User Orders**
   - Kullanıcı emirleri yok
   - Open orders / trade history placeholder

6. **Error Handling**
   - Global error boundary yok
   - API error handling minimal

7. **Loading States**
   - Skeleton loaders yok
   - Loading state'ler basit

### Önerilen İyileştirmeler

1. **State Management**
   - Zustand veya Jotai ile global state
   - SWR veya React Query ile data fetching/caching

2. **WebSocket Integration**
   - Socket.io veya native WebSocket
   - Real-time orderbook/trades/prices

3. **Component Library**
   - Shared UI components klasörü (`components/ui/`)
   - Button, Card, Table, Input gibi base components

4. **Testing**
   - Unit test yok
   - E2E test yok
   - Integration test yok

5. **Documentation**
   - API documentation yok
   - Component documentation yok

---

## 8. Yeni Ekran Ekleme Rehberi

### Binance-style Trade Ekranı Eklemek İçin

**Önerilen Lokasyonlar:**

1. **Yeni Trade Sayfası:**
   ```
   app/trade-v2/page.tsx  (veya app/trade-advanced/page.tsx)
   ```

2. **Shared Components:**
   ```
   components/trade/
   ├── TradeLayout.tsx        # Main layout wrapper
   ├── ChartPanel.tsx         # Chart container
   ├── OrderbookPanel.tsx     # Orderbook wrapper
   └── OrderPanel.tsx         # Order form wrapper
   ```

3. **API Endpoints:**
   ```
   app/api/trade/
   ├── submit-order/route.ts  # Order submission
   ├── user-orders/route.ts   # User's orders
   └── cancel-order/route.ts  # Order cancellation
   ```

4. **Hooks (eğer custom hook'lar eklenecekse):**
   ```
   hooks/
   ├── useMarket.ts           # Market data hook
   ├── useOrderbook.ts        # Orderbook hook
   └── useTrades.ts           # Trades hook
   ```

### Mevcut Yapıyı Genişletme

**State Management için:**
- `lib/store.ts` - Zustand store oluşturulabilir
- `lib/api-client.ts` - Centralized API client

**Real-time için:**
- `lib/websocket.ts` - WebSocket connection manager
- `hooks/useWebSocket.ts` - WebSocket hook

**UI Components için:**
- `components/ui/` - Base components (Button, Input, Card, etc.)

---

## 9. Özet & Notlar

### Güçlü Yönler
✅ Next.js 14 App Router kullanımı  
✅ TypeScript ile type safety  
✅ Binance-inspired design system  
✅ Modüler component yapısı  
✅ OHLC calculation utilities hazır  
✅ API route yapısı temiz  

### Zayıf Yönler
❌ Production-ready database yok  
❌ Real-time updates yok (WebSocket)  
❌ Authentication/Authorization yok  
❌ Global state management yok  
❌ Testing coverage yok  
❌ Error handling minimal  
❌ Order execution engine yok  

### Sonuç

**Mevcut Durum:** Proje demo/akademik amaçlı, Binance-style UI/UX iyi implement edilmiş, ancak production için kritik eksikler var.

**Production'a Geçiş İçin:**
1. Veritabanı entegrasyonu (PostgreSQL/MongoDB)
2. Authentication sistemi (NextAuth.js veya custom)
3. WebSocket real-time updates
4. Order matching engine
5. Global state management (Zustand/SWR)
6. Testing framework (Jest/Vitest + Testing Library)
7. Error boundaries ve error handling
8. Monitoring ve logging

---

**Dokümantasyon Oluşturuldu:** 2024  
**Son Güncelleme:** Şimdi  
**Sıradaki Adım:** Production database setup veya yeni trade screen feature'ı


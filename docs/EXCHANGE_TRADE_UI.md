# AntiCEX - Trade UI Layout Documentation

**Binance-style Trading Interface Structure**  
**Last Updated:** 2024

---

## Overview

Bu dokümantasyon, AntiCEX exchange platformunun trade ekranı layout'unu ve component yapısını açıklar. Binance'in profesyonel 3-kolonlu trading interface yapısını takip eder.

---

## 1. Layout Structure

### 3-Column Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                         Full Height Screen                       │
│  ┌──────────┬───────────────────────────┬─────────────────────┐ │
│  │   Left   │        Center             │        Right        │ │
│  │  (18%)   │        (47%)              │        (35%)        │ │
│  │          │                           │                     │ │
│  │ Market   │  Market Header            │  Order Form         │ │
│  │ List     │  ┌─────────────────────┐  │  ┌───────────────┐  │ │
│  │ + Tabs   │  │                     │  │  │ Limit/Market  │  │ │
│  │          │  │   Trading Chart     │  │  │ Price Input   │  │ │
│  │          │  │   (Candlestick)     │  │  │ Amount Input  │  │ │
│  │          │  │                     │  │  │ BUY/SELL      │  │ │
│  │          │  └─────────────────────┘  │  └───────────────┘  │ │
│  │          │                           │                     │ │
│  │          │  User Tabs                │  Orderbook          │ │
│  │          │  ┌─────────────────────┐  │  ┌───────────────┐  │ │
│  │          │  │ Open Orders         │  │  │ Asks (Sell)   │  │ │
│  │          │  │ Order History       │  │  │ ──────────────│  │ │
│  │          │  │ Trade History       │  │  │ Bids (Buy)    │  │ │
│  │          │  └─────────────────────┘  │  └───────────────┘  │ │
│  │          │                           │                     │ │
│  │          │                           │  Recent Trades      │ │
│  │          │                           │  ┌───────────────┐  │ │
│  │          │                           │  │ Price | Qty   │  │ │
│  │          │                           │  │ Time          │  │ │
│  │          │                           │  └───────────────┘  │ │
│  └──────────┴───────────────────────────┴─────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Column Specifications

| Column | Width | Background | Border |
|--------|-------|------------|--------|
| **Left** | 18% | `bg-bg-surface` | Right border (`border-r`) |
| **Center** | 47% | `bg-bg-main` | None (flex-1) |
| **Right** | 35% | `bg-bg-surface` | Left border (`border-l`) |

---

## 2. Component Architecture

### Main Layout Component

**`components/trade/TradeLayout.tsx`**

Ana layout wrapper component'i. 3 kolonu organize eder.

**Props:**
```typescript
interface TradeLayoutProps {
  leftPanel: React.ReactNode   // Market list
  centerPanel: React.ReactNode // Chart + user tabs
  rightPanel: React.ReactNode  // Order form + orderbook + trades
}
```

**Usage:**
```tsx
<TradeLayout
  leftPanel={<MarketList />}
  centerPanel={<Chart + UserTabs />}
  rightPanel={<OrderForm + Orderbook + TradesList />}
/>
```

---

## 3. Left Column - Market List (~18%)

### Component: `MarketList`

**Location:** `components/MarketList.tsx`

**Purpose:** Market listesi ve tab navigation (Gainers, Losers, 24h Volume, All)

**Features:**
- Tab bar: Gainers, Losers, 24h Vol, All
- Market rows: Symbol, Price, Change %
- Click to select market
- Real-time updates (5s interval)

**Props:**
```typescript
interface MarketListProps {
  selectedMarket?: string
  onSelectMarket: (symbol: string) => void
}
```

**Data Source:**
- API: `GET /api/markets/stats?tab={gainers|losers|volume|all}`
- Updates: Every 5 seconds

**Future Data Props:**
```typescript
// Prop structure for future integration
{
  markets: MarketWithStats[]
  loading: boolean
  error?: string
}
```

---

## 4. Center Column - Chart + User Tabs (~47%)

### 4.1 Market Header

**Component:** `MarketHeader`

**Location:** `components/trade/MarketHeader.tsx`

**Purpose:** Market symbol, price badge, ve 24h stats gösterimi

**Props:**
```typescript
interface MarketHeaderProps {
  symbol: string
  stats?: MarketStats24h
}
```

**Displays:**
- Market symbol (e.g., "NOP/USDT")
- Price + change % badge
- 24h High, 24h Low, 24h Volume

**Future Data Props:**
```typescript
{
  symbol: string
  stats: MarketStats24h  // From /api/markets/stats
}
```

---

### 4.2 Chart Panel

**Component:** `ChartPanel`

**Location:** `components/trade/ChartPanel.tsx`

**Purpose:** Trading chart container

**Props:**
```typescript
interface ChartPanelProps {
  symbol: string
  height?: number
  children?: React.ReactNode
}
```

**Current Implementation:**
- Uses `MarketChart` component (lightweight-charts wrapper)
- Shows candlestick chart with real-time updates

**Future Data Props:**
```typescript
{
  symbol: string
  klines: Kline[]  // From /api/markets/[symbol]/klines
  interval: string // '1m', '5m', '1h', etc.
  height: number
}
```

**Chart Features (Future):**
- Interval selector (1m, 5m, 15m, 1h, etc.)
- Technical indicators (SMA, EMA, MACD, etc.)
- Drawing tools
- Time range selector

---

### 4.3 User Tabs

**Component:** `UserTabs`

**Location:** `components/trade/UserTabs.tsx`

**Purpose:** User-specific data tabs (Open Orders, Order History, Trade History)

**Props:**
```typescript
interface UserTabsProps {
  activeTab: 'open-orders' | 'order-history' | 'trade-history'
  onChange: (tab: UserTabType) => void
  children: React.ReactNode
}
```

**Tabs:**

1. **Open Orders**
   - Pending/active orders
   - Cancel button for each order
   - Real-time status updates

2. **Order History**
   - Completed/cancelled orders
   - Pagination support
   - Filter by date range

3. **Trade History**
   - Executed trades
   - Filter by date range
   - Export functionality

**Future Data Props:**
```typescript
// Open Orders Tab
{
  orders: Order[]
  onCancelOrder: (orderId: string) => void
  loading: boolean
}

// Order History Tab
{
  orders: Order[]
  pagination: { page: number, limit: number, total: number }
  onPageChange: (page: number) => void
}

// Trade History Tab
{
  trades: TradeEntity[]
  pagination: { page: number, limit: number, total: number }
  filters: { startDate?: Date, endDate?: Date }
}
```

**Data Sources (Future):**
- Open Orders: `GET /api/orders/open`
- Order History: `GET /api/orders/history`
- Trade History: `GET /api/trades/history`

---

## 5. Right Column - Order Panel (~35%)

### 5.1 Order Form

**Component:** `OrderForm`

**Location:** `components/OrderForm.tsx`

**Purpose:** Limit/Market order submission form

**Features:**
- Order type tabs: Limit / Market
- Price input (Limit orders)
- Amount input with % buttons (25%, 50%, 75%, 100%)
- Total, Fee, Estimated cost display
- BUY / SELL buttons

**Props:**
```typescript
interface OrderFormProps {
  symbol: string
  marketStats?: MarketStats24h
}
```

**Future Data Props:**
```typescript
{
  symbol: string
  marketStats: MarketStats24h
  userBalance: {
    base: number    // Available base asset
    quote: number   // Available quote asset (USDT)
  }
  onOrderSubmit: (order: OrderFormData) => Promise<void>
  loading: boolean
}
```

**Order Submission:**
- **Current:** Demo mode (alert)
- **Future:** `POST /api/orders` endpoint

---

### 5.2 Orderbook

**Component:** `Orderbook`

**Location:** `components/Orderbook.tsx`

**Purpose:** Display buy (bids) and sell (asks) orders

**Layout:**
- Top: Asks (sell orders) - red background
- Middle: Spread indicator
- Bottom: Bids (buy orders) - green background

**Props:**
```typescript
interface OrderbookProps {
  symbol: string
  maxLevels?: number
}
```

**Future Data Props:**
```typescript
{
  symbol: string
  orderbook: {
    bids: OrderbookEntry[]  // Sorted descending
    asks: OrderbookEntry[]  // Sorted ascending
    spread: number
    lastPrice: number
  }
  depth?: number  // Depth visualization level
  realTime?: boolean  // WebSocket updates
}
```

**Data Source:**
- **Current:** `GET /api/markets/[symbol]/orderbook` (demo data)
- **Future:** WebSocket real-time updates

**Features (Future):**
- Click price to set order form price
- Depth visualization (cumulative total)
- Real-time updates via WebSocket

---

### 5.3 Recent Trades

**Component:** `TradesList`

**Location:** `components/TradesList.tsx`

**Purpose:** Display recent trades for selected market

**Layout:**
- Table: Price | Amount | Time
- Color-coded prices (green for buy, red for sell)

**Props:**
```typescript
interface TradesListProps {
  symbol: string
  limit?: number
}
```

**Future Data Props:**
```typescript
{
  symbol: string
  trades: TradeEntity[]
  limit?: number
  realTime?: boolean  // WebSocket updates
}
```

**Data Source:**
- **Current:** `GET /api/markets/[symbol]/trades?limit=20`
- **Future:** WebSocket real-time updates

**Features (Future):**
- Real-time trade feed
- Sound alerts for large trades
- Auto-scroll to latest trades

---

## 6. Component Organization

### Directory Structure

```
components/
├── trade/                      # Trade-specific components
│   ├── TradeLayout.tsx        # Main 3-column layout wrapper
│   ├── MarketHeader.tsx       # Market header with stats
│   ├── ChartPanel.tsx         # Chart container
│   ├── UserTabs.tsx           # User tabs (orders/history)
│   ├── MarketTabs.tsx         # Market list tabs (gainers/losers)
│   ├── OrderPanel.tsx         # Right panel wrapper
│   └── index.ts               # Central export
│
├── MarketList.tsx             # Market list (left column)
├── MarketChart.tsx            # Trading chart (lightweight-charts)
├── OrderForm.tsx              # Order submission form
├── Orderbook.tsx              # Orderbook display
├── TradesList.tsx             # Recent trades list
└── MarketStatsBadge.tsx       # Price + % change badge
```

---

## 7. Data Flow

### Market Selection Flow

```
User clicks market in MarketList
  ↓
onSelectMarket(symbol) called
  ↓
TradePage state updates: selectedMarket
  ↓
useEffect triggers: fetchMarketStats()
  ↓
API call: GET /api/markets/stats?tab=all
  ↓
MarketStats24h data received
  ↓
All components re-render with new market data
  ↓
- MarketChart fetches klines
- Orderbook fetches orderbook
- TradesList fetches trades
- OrderForm updates with new stats
```

### Real-time Updates (Future)

```
WebSocket connection established
  ↓
Subscribe to market channels:
  - market.{symbol}.trades
  - market.{symbol}.orderbook
  - market.{symbol}.price
  ↓
On message received:
  - Update TradesList (append new trade)
  - Update Orderbook (merge updates)
  - Update MarketChart (append new candle)
  - Update MarketStatsBadge (new price)
```

---

## 8. Props & Data Interfaces

### Trade Page Props

```typescript
// TradePage component (no props, uses internal state)
{
  // State
  selectedMarket: string
  marketStats: MarketStats24h | null
  userTab: 'open-orders' | 'order-history' | 'trade-history'
  
  // Functions
  handleSelectMarket: (symbol: string) => void
  fetchMarketStats: () => Promise<void>
  setUserTab: (tab: UserTabType) => void
}
```

### Component Props Summary

| Component | Key Props | Data Source |
|-----------|-----------|-------------|
| `TradeLayout` | `leftPanel`, `centerPanel`, `rightPanel` | N/A (wrapper) |
| `MarketList` | `selectedMarket`, `onSelectMarket` | `/api/markets/stats` |
| `MarketHeader` | `symbol`, `stats` | `MarketStats24h` |
| `ChartPanel` | `symbol`, `children` | N/A (container) |
| `MarketChart` | `symbol`, `interval` | `/api/markets/[symbol]/klines` |
| `UserTabs` | `activeTab`, `onChange`, `children` | User-specific data |
| `OrderForm` | `symbol`, `marketStats` | `MarketStats24h` |
| `Orderbook` | `symbol` | `/api/markets/[symbol]/orderbook` |
| `TradesList` | `symbol`, `limit` | `/api/markets/[symbol]/trades` |

---

## 9. Future Enhancements

### Planned Features

1. **Real-time Updates**
   - WebSocket integration for live data
   - Price ticker updates
   - Orderbook depth updates
   - Trade feed streaming

2. **Advanced Chart**
   - Technical indicators
   - Drawing tools
   - Multiple timeframes
   - Chart layouts (standard/advanced)

3. **Order Management**
   - Stop-loss/Take-profit orders
   - OCO (One-Cancels-Other) orders
   - Trailing stop orders
   - Order templates

4. **Trading Tools**
   - Position calculator
   - P&L calculator
   - Risk calculator
   - Trading journal

5. **Responsive Design**
   - Mobile view
   - Tablet view
   - Collapsible panels

---

## 10. Best Practices

### Component Guidelines

1. **Separation of Concerns**
   - Layout components: Structure only
   - Data components: Fetch + display
   - UI components: Presentation only

2. **State Management**
   - Local state for UI (tabs, inputs)
   - Props for data passing
   - Context/Store for global state (future)

3. **Performance**
   - Memoize expensive calculations
   - Debounce API calls
   - Virtualize long lists
   - Lazy load chart data

4. **Accessibility**
   - Keyboard navigation
   - Screen reader support
   - Focus management
   - ARIA labels

---

## Resources

- **Layout Component:** `components/trade/TradeLayout.tsx`
- **Trade Page:** `app/trade/page.tsx`
- **Theme Guide:** `docs/EXCHANGE_UI_GUIDE.md`
- **Data Models:** `docs/EXCHANGE_DATA_MODEL.md`

---

**Last Updated:** 2024  
**Version:** 1.0


# Localhost Setup Guide

**AntiCEX - Non-Custodial Trading Platform**  
**Quick Start Guide**

---

## ✅ Prerequisites

- Node.js 18+ installed
- npm or yarn installed

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

### 3. Open Browser

Navigate to: **http://localhost:3000**

---

## 📄 Available Pages

### Landing Page
- **URL:** `http://localhost:3000/`
- **Features:**
  - Hero section
  - Feature cards
  - "Launch App" button → `/markets`

### Markets Page
- **URL:** `http://localhost:3000/markets`
- **Features:**
  - Chain filter (All, ETH, BSC, Arbitrum, zkSync, Base, Optimism)
  - Tabs: All, Gainers, Losers, New
  - Market table with: Token, Price, 24h Change, 24h Volume, Risk Score
  - "Trade" button → `/swap?token=XXX`

### Swap Page
- **URL:** `http://localhost:3000/swap`
- **Features:**
  - Network selector
  - From/To token inputs
  - Amount input
  - Price impact, min receive, slippage display
  - Mini chart on right side
  - "Swap" button (mock transaction)

### Bridge Page
- **URL:** `http://localhost:3000/bridge`
- **Features:**
  - From/To network selection
  - Token selection
  - Amount input
  - Route display
  - "Bridge Now" button (mock transaction)

### Futures Page
- **URL:** `http://localhost:3000/futures`
- **Features:**
  - Perp markets list
  - Chart area
  - Order form
  - Positions table

### Token Detail Page
- **URL:** `http://localhost:3000/token/[id]`
- **Example:** `http://localhost:3000/token/ETH`
- **Features:**
  - Token info
  - Price chart with timeframe selector (1m, 5m, 15m, 1h, 4h, 1d)
  - Risk assessment panel
  - Trade button

### Listing Request Page
- **URL:** `http://localhost:3000/listing`
- **Features:**
  - Token listing application form
  - Submit listing request

### Admin Listing Management
- **URL:** `http://localhost:3000/admin/listing`
- **Features:**
  - View listing requests
  - Update status (new → reviewing → approved/rejected)

---

## 🎨 UI Features

### Theme
- **Dark Binance-style theme**
- Professional color scheme
- Smooth transitions
- Responsive design

### Components
- **Header:** Logo, Navigation, Wallet Connect
- **Footer:** Links and copyright
- **Charts:** Professional candlestick charts (lightweight-charts)
- **Risk Badges:** Color-coded risk indicators
- **Cards:** Clean card-based layout

---

## 🔌 API Endpoints

### Markets
- `GET /api/markets` - Market list (mock data)
- `GET /api/market/[symbol]` - Market detail (mock data)

### Swap
- `GET /api/swap/quote` - Swap quote (mock)
- `POST /api/swap/quote` - Advanced quote with MEV protection

### Bridge
- `GET /api/bridge/route` - Bridge route (mock)
- `POST /api/bridge/quote` - Advanced bridge quote

### Risk
- `GET /api/tokens/risk-score` - Token risk score

### Listing
- `POST /api/listing/apply` - Submit listing request
- `GET /api/admin/listings` - View listings (admin)
- `PATCH /api/admin/listings` - Update listing status (admin)

---

## 🧪 Testing

### Test All Pages
1. Navigate through all pages using header navigation
2. Test chain filters on Markets page
3. Test swap form (enter tokens and amount)
4. Test bridge form (select networks and token)
5. Test token detail page (click "Trade" on any market)
6. Test chart timeframes on token detail page

### Test Wallet Connect
1. Click "Connect Wallet" in header
2. Mock wallet connection (no real wallet needed for UI testing)

### Test Forms
1. Fill out swap form → Click "Swap" → See mock transaction log
2. Fill out bridge form → Click "Bridge Now" → See mock transaction log
3. Fill out listing form → Submit → See success page

---

## 📝 Mock Data

All data is currently **mock** for UI testing:

- **Markets:** 10 dummy tokens with prices, volumes, risk scores
- **Swap Quotes:** Mock calculation (amount * 0.997)
- **Bridge Routes:** Mock Stargate route
- **Charts:** 30 dummy candles generated per request
- **Risk Scores:** Mock calculation based on token address hash

---

## 🐛 Troubleshooting

### Port Already in Use
If port 3000 is busy:
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
PORT=3001 npm run dev
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Chart Not Loading
- Check browser console for errors
- Ensure `lightweight-charts` is installed
- Verify chart container has height set

### API Errors
- Check browser Network tab
- Verify API routes exist in `app/api/`
- Check server console for errors

---

## 🚀 Next Steps

### Production Readiness
1. **Real Data Integration:**
   - Connect DexScreener/GeckoTerminal APIs
   - Replace mock market data
   - Integrate real swap/bridge routes

2. **Wallet Integration:**
   - Connect real wallet (MetaMask, WalletConnect)
   - Implement transaction signing
   - Add transaction status tracking

3. **Contract Deployment:**
   - Deploy SwapRouter contract
   - Update router addresses
   - Test real swaps

4. **Database:**
   - Migrate listings from JSON to database
   - Add user preferences storage
   - Add transaction history

---

## 📚 Documentation

- **Architecture:** `docs/EXCHANGE_ARCH_OVERVIEW.md`
- **UI Guide:** `docs/EXCHANGE_UI_GUIDE.md`
- **Advanced Features:** `docs/ADVANCED_FEATURES.md`
- **FAZ 17-23 Summary:** `docs/FAZ_17_23_SUMMARY.md`

---

## ✅ Verification Checklist

- [x] All pages load without errors
- [x] Navigation works between pages
- [x] Charts display correctly
- [x] Forms submit (mock)
- [x] API endpoints return data
- [x] Wallet connect UI works
- [x] Responsive design works
- [x] Dark theme applied correctly

---

**Status:** ✅ Ready for Localhost Testing  
**Last Updated:** 2024


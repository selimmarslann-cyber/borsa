# AntiCEX - Non-Custodial Perpetuals Overview

**Zero Custody Futures Trading**  
**Last Updated:** 2024

---

## Overview

AntiCEX provides a **completely non-custodial** perpetual futures trading interface. All positions are held on external perp protocols (GMX, dYdX, Synthetix, etc.). We never hold user funds.

---

## Architecture

### Perp Provider Abstraction

**Location:** `lib/perps/providers/`

All perp protocol integrations implement the `IPerpProvider` interface:

```typescript
interface IPerpProvider {
  getSupportedMarkets(chain: ChainId): Promise<string[]>
  getMarketInfo(chain: ChainId, symbol: string): Promise<PerpMarketInfo>
  getUserPositions(chain: ChainId, walletAddress: string): Promise<UserPosition[]>
  buildOpenPositionTx(params): Promise<OpenPositionTxData>
  buildClosePositionTx(params): Promise<ClosePositionTxData>
  getFundingRate(chain: ChainId, symbol: string): Promise<FundingRateInfo>
  getOpenInterestAndVolume(chain: ChainId, symbol: string): Promise<...>
}
```

### Supported Providers

#### GMX (Arbitrum)
- **Chain:** Arbitrum
- **Markets:** ETH-PERP, BTC-PERP, LINK-PERP, UNI-PERP, ARB-PERP
- **Max Leverage:** 50x
- **Contract:** GMX Router + Vault

#### Synthetix (Future)
- **Status:** TODO
- **Chains:** Optimism, Base

#### dYdX v4 (Future)
- **Status:** TODO
- **Chains:** dYdX Chain

#### Vela (Future)
- **Status:** TODO
- **Chains:** Arbitrum

---

## Perp Router

**Location:** `lib/perps/PerpRouter.ts`

The router selects the best provider for each market based on:
1. **Liquidity** (open interest)
2. **Fees**
3. **Price**

**Flow:**
```
User Request → PerpRouter → Select Best Provider → Build TX Data → User Signs & Sends
```

---

## Position Lifecycle

### 1. Open Position

```
User → Select Market → Enter Leverage & Collateral → Click "Open Long/Short"
  ↓
PerpRouter → Select Best Provider → Build TX Data
  ↓
User → Sign Transaction via Wallet → Send to Perp Protocol
  ↓
Position → Held on Perp Protocol (GMX, dYdX, etc.)
```

### 2. View Positions

```
User → Connect Wallet → Fetch Positions from All Providers
  ↓
Display: Size, Entry Price, Mark Price, Liq Price, PnL
```

### 3. Close Position

```
User → Click "Close" → PerpRouter → Build Close TX
  ↓
User → Sign Transaction → Position Closed on Protocol
```

### 4. Liquidation

- **We don't liquidate** - liquidation happens on the perp protocol
- We only display liquidation price from provider data

---

## Order Types

### Market Order
- Opens position immediately at current market price
- Supported by all providers

### Limit Order
- Opens position when price reaches limit
- Provider-dependent (some support, some don't)

### Stop Order
- Opens position when price reaches stop level
- Provider-dependent

### Take Profit / Stop Loss
- Set TP/SL on existing positions
- Provider-dependent (GMX may support via separate contracts)

---

## Funding Rates

**What is Funding?**
- Periodic payment between longs and shorts
- Typically every 8 hours
- Rate = (Long OI - Short OI) / Total OI * Funding Rate Coefficient

**Display:**
- Positive rate = Longs pay shorts
- Negative rate = Shorts pay longs

**Source:** Fetched from perp provider contracts

---

## Fee Structure

### Execution Fees
- **Perp Protocol Fee:** Varies by provider (e.g., GMX: 0.1% opening, 0.1% closing)
- **Our Fee:** Partner/referral fee (if supported by protocol)

### Funding Fees
- Paid/received every 8 hours (typical)
- Based on funding rate and position size

---

## Risk & Compliance

### Zero Custody
- ✅ User funds always in their wallet
- ✅ Positions held on perp protocols
- ✅ We never hold user funds
- ✅ No liquidation engine (handled by protocols)

### Regulatory
- **No KYC Required:** Users trade with their own wallets
- **No AML Tracking:** We don't track user funds
- **Minimal Risk:** We're just a UI + router

---

## API Endpoints

### Markets
```
GET /api/perps/markets?chain=arbitrum
GET /api/perps/markets/{symbol}?chain=arbitrum
```

### Positions
```
GET /api/perps/positions?chain=arbitrum&wallet={address}
```

### Open Position
```
POST /api/perps/open-position
Body: {
  chain, symbol, side, leverage, collateralAmount, orderType, walletAddress
}
Returns: { txData, provider, marketInfo }
```

### Close Position
```
POST /api/perps/close-position
Body: {
  chain, symbol, positionId, provider, walletAddress
}
Returns: { txData }
```

---

## UI Components

### FuturesPage
- Main futures trading interface
- Binance Futures-style layout

### FuturesMarketList
- Lists available perp markets
- Shows price, 24h change, funding rate

### FuturesChart
- Price chart for selected market
- Mark price, liquidation levels overlay

### FuturesOrderForm
- Order placement form
- Leverage slider, collateral input, TP/SL

### FuturesPositions
- User's open positions table
- PnL, liquidation price, close button

---

## Future Enhancements

1. **More Providers:** Synthetix, dYdX v4, Vela
2. **Advanced Orders:** Trailing stop, OCO
3. **Multi-Chain:** Cross-chain position management
4. **Portfolio View:** Aggregate PnL across all positions
5. **Funding History:** Track funding payments

---

## Resources

- **Provider Interface:** `lib/perps/providers/base.ts`
- **GMX Provider:** `lib/perps/providers/gmx.ts`
- **Perp Router:** `lib/perps/PerpRouter.ts`
- **Types:** `types/perps.ts`
- **UI:** `components/futures/`

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Non-Custodial ✅


# AntiCEX - Non-Custodial Architecture

**Zero Custody Exchange**  
**Last Updated:** 2024

---

## Overview

AntiCEX is a **completely non-custodial** exchange platform. We **never hold user funds**. All trading happens directly from the user's wallet to DEXes via smart contracts.

---

## Core Principles

### ✅ What We Do

1. **Market Data Aggregation**
   - Fetch market data from DexScreener, GeckoTerminal, 1inch
   - Display gainers/losers/trending lists
   - Show real-time prices and charts

2. **Swap Aggregation**
   - Route swaps through best DEX routes
   - Take small fee via smart contract
   - User funds stay in their wallet

3. **Limit/Stop/Take-Profit Orders**
   - Use 1inch Limit Order Protocol (on-chain)
   - Use Gelato Web3 Functions for stop-loss/TP
   - All orders are on-chain, user signs transactions

4. **UI/UX**
   - Binance-style trading interface
   - Connect Wallet (MetaMask, WalletConnect)
   - Professional dark theme

### ❌ What We DON'T Do

1. **Deposit/Withdraw** - Users never send funds to us
2. **Balance Storage** - We don't track user balances
3. **Treasury/Wallet** - We don't hold any user funds
4. **KYC/AML** - No user verification (optional for compliance)
5. **Custodial Wallets** - No hot/cold wallets
6. **Matching Engine** - Orders executed on-chain via DEXes

---

## Architecture

### 1. Multi-Chain Market Data

**Source:** `lib/services/market-data-aggregator.ts`

Fetches market data from:
- **DexScreener API**: Real-time DEX prices, volume, liquidity
- **GeckoTerminal API**: Market statistics, trending tokens
- **1inch Token API**: Token metadata, prices

**Chains Supported:**
- Ethereum
- BSC (Binance Smart Chain)
- Polygon
- Arbitrum
- Optimism
- Base
- zkSync Era

### 2. Swap Router (DEX Aggregator)

**Smart Contract:** `contracts/SwapRouter.sol` (to be implemented)

**Function:**
```solidity
function routeSwap(
  address tokenIn,
  address tokenOut,
  uint256 amount,
  uint256 slippageBps
) external payable returns (uint256 amountOut) {
  // Find best DEX route
  // Execute swap via DEX
  // Take fee (e.g., 10 bps = 0.1%)
  // Return to user
}
```

**DEX Providers:**
- Uniswap V2/V3
- PancakeSwap
- SushiSwap
- 1inch Swap API (fallback)

**Flow:**
```
User Wallet → Approve Router → Router → Best DEX → User Wallet
                                      ↓
                                 Fee (0.1%)
```

### 3. Non-Custodial Limit Orders

**Protocol:** 1inch Limit Order Protocol

**Flow:**
1. User creates limit order (signs message)
2. Order stored on-chain (1inch contract)
3. Filler executes order when price matches
4. Swap happens directly via DEX
5. User receives tokens in their wallet

**No Custody:**
- User never deposits funds
- Order is just a signed message
- Execution happens on-chain via DEX

### 4. Non-Custodial Stop-Loss / Take-Profit

**Protocol:** Gelato Web3 Functions

**Flow:**
1. User creates stop-loss/TP order (signs message)
2. Order parameters stored on-chain
3. Gelato monitors price (via oracles)
4. When triggered, Gelato executes swap via DEX
5. User receives tokens in their wallet

**No Custody:**
- User never deposits funds
- Gelato executes on user's behalf (with user's signature)
- All execution happens on-chain

---

## API Endpoints

### Market Data

```
GET /api/markets/multi-chain?chain=ethereum&filter=gainers
GET /api/markets/multi-chain?chain=bsc&filter=losers
GET /api/markets/multi-chain?chain=polygon&filter=trending
```

### Swap (Future)

```
POST /api/swap/quote
POST /api/swap/execute
```

### Orders (Future)

```
GET /api/orders/limit?user={address}  # 1inch API
GET /api/orders/stop?user={address}   # Gelato API
```

---

## User Flow

### 1. Connect Wallet

```
User → Click "Connect Wallet" → MetaMask/WalletConnect → User approves connection
```

### 2. View Markets

```
User → Select Chain → View Gainers/Losers/Trending → Select Token Pair
```

### 3. Swap Tokens

```
User → Select Token Pair → Enter Amount → Review Quote → Approve Router
→ Sign Transaction → Swap Executed → Tokens in User Wallet
```

### 4. Place Limit Order

```
User → Create Limit Order → Sign Message (1inch Protocol) → Order On-Chain
→ Filler Executes → Swap Via DEX → Tokens in User Wallet
```

### 5. Place Stop-Loss

```
User → Create Stop-Loss → Sign Message (Gelato) → Order On-Chain
→ Price Reaches Trigger → Gelato Executes → Swap Via DEX → Tokens in User Wallet
```

---

## Security & Compliance

### Security

- **Zero Custody**: No funds held = no hack risk
- **On-Chain Execution**: All swaps via audited DEX contracts
- **User Control**: Users always control their private keys

### Compliance

- **No KYC Required**: Users trade with their own wallets
- **No AML Tracking**: We don't track user funds
- **Regulatory Risk**: Minimal (we're just a UI + router)

---

## Fee Structure

### Swap Fees

- **Router Fee**: 0.1% (10 bps) - taken by router contract
- **DEX Fee**: Varies by DEX (e.g., 0.3% for Uniswap)
- **Total**: ~0.4% per swap

### Order Fees

- **Limit Orders**: No upfront fee, small fee on execution
- **Stop-Loss/TP**: Gelato execution fee (gas + service fee)

---

## Future Enhancements

1. **Multi-Chain Bridge Integration**: Route swaps across chains
2. **Advanced Order Types**: Trailing stop, OCO orders
3. **Portfolio Tracking**: Read-only portfolio view (no custody)
4. **Yield Farming**: Integrate with DeFi protocols

---

## Resources

- **Market Data:** `lib/services/market-data-aggregator.ts`
- **Chains Config:** `lib/chains.ts`
- **Wallet Connect:** `components/WalletConnect.tsx`
- **Types:** `types/chain.ts`

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Non-Custodial ✅


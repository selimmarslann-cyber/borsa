# AntiCEX - Non-Custodial Principles

**Zero Custody Guarantee**  
**Last Updated:** 2024

---

## Core Principle

**AntiCEX is NOT a custodial exchange. We NEVER hold user funds.**

---

## What We Are

### ✅ Aggregator + Interface

1. **Market Data Aggregator**
   - Fetches market data from DexScreener, GeckoTerminal, 1inch
   - Displays prices, charts, gainers/losers
   - No custody involved

2. **Swap Router**
   - Routes swaps through best DEX routes
   - Takes small fee via smart contract
   - User funds stay in their wallet

3. **Perp Router**
   - Routes positions to best perp protocols (GMX, dYdX, etc.)
   - Takes partner/referral fee (if supported)
   - Positions held on external protocols

4. **UI/UX Provider**
   - Binance-style trading interface
   - Professional dark theme
   - Real-time data display

---

## What We Are NOT

### ❌ Custodial Exchange

1. **No Deposit/Withdraw**
   - Users never send funds to us
   - No deposit addresses
   - No withdrawal system

2. **No Balance Storage**
   - We don't track user balances
   - No internal ledger
   - No account system

3. **No Treasury/Wallet**
   - We don't hold any user funds
   - No hot/cold wallets
   - No multi-sig custody

4. **No Matching Engine**
   - We don't match orders
   - Orders executed on-chain via DEXes
   - Positions held on perp protocols

5. **No Liquidation Engine**
   - We don't liquidate positions
   - Liquidation handled by perp protocols
   - We only display liquidation prices

6. **No KYC/AML**
   - No user verification required
   - No identity checks
   - Users trade with their own wallets

---

## Technical Implementation

### User Flow

```
1. User connects wallet (MetaMask, WalletConnect)
   ↓
2. User views markets (data from external APIs)
   ↓
3. User places order:
   - Swap: Router builds DEX swap tx → User signs → Executes on DEX
   - Perp: Router builds perp protocol tx → User signs → Position on protocol
   ↓
4. User funds:
   - Always in user's wallet
   - Never in our custody
   - Direct interaction with DEXes/protocols
```

### Transaction Flow

```
User Request → Our API → Build TX Data → Return to User
                                      ↓
User Wallet → Sign TX → Send to DEX/Protocol → Execution
```

**We never send transactions on behalf of users.**

---

## Security Model

### Zero Custody = Zero Hack Risk

- **No funds held = No hack target**
- **No private keys = No key management risk**
- **No custody = No regulatory custody requirements**

### User Control

- Users always control their private keys
- Users always approve transactions
- Users can disconnect wallet anytime

---

## Regulatory Perspective

### What We Are (Legally)

1. **Software Provider**
   - We provide trading interface software
   - Similar to MetaMask, Uniswap interface

2. **Aggregator Service**
   - We aggregate market data
   - We route trades to best providers
   - We don't execute trades ourselves

3. **Fee Recipient**
   - We receive fees from smart contracts
   - Similar to Uniswap fee recipients
   - No custody involved

### What We Are NOT (Legally)

1. **Not a Money Transmitter**
   - We don't transmit funds
   - Users send funds directly to DEXes/protocols

2. **Not a Custodian**
   - We don't hold user funds
   - No custody license required

3. **Not a Securities Exchange**
   - We don't list securities
   - We aggregate existing DEX markets

---

## Code Verification

### No Custody Code

✅ **Verified:** No deposit/withdraw endpoints  
✅ **Verified:** No user_balances table/model  
✅ **Verified:** No treasury/wallet storage  
✅ **Verified:** No KYC/AML systems  
✅ **Verified:** No matching engine (user-to-user)  
✅ **Verified:** All transactions built for user signature  

### Transaction Pattern

```typescript
// ✅ CORRECT: Return TX data for user to sign
const txData = await buildOpenPositionTx(params)
return { txData } // User signs and sends

// ❌ WRONG: We never do this
await sendTransactionOnBehalfOfUser(txData) // NEVER
```

---

## Fee Model

### How We Earn

1. **Swap Fees**
   - Router contract takes fee (e.g., 0.1%)
   - Fee goes to our address
   - User pays fee as part of swap

2. **Perp Fees**
   - Partner/referral fee from perp protocols
   - If protocol supports affiliate model
   - Fee paid by protocol, not user directly

3. **No Custody Fees**
   - No deposit fees
   - No withdrawal fees
   - No custody charges

---

## User Responsibilities

### What Users Must Do

1. **Connect Wallet**
   - Users must connect their own wallet
   - We don't create wallets for users

2. **Approve Transactions**
   - Users must approve all transactions
   - Users must sign with their private key

3. **Manage Funds**
   - Users manage their own funds
   - Users responsible for security

4. **Understand Risks**
   - Trading risks (slippage, liquidation)
   - Smart contract risks
   - Protocol risks (GMX, dYdX, etc.)

---

## Compliance

### KYC/AML

- **Not Required:** We don't hold funds, so no KYC needed
- **Optional:** Can add optional KYC for compliance (doesn't affect trading)

### Tax Reporting

- **User Responsibility:** Users report their own trades
- **No Reporting:** We don't report to tax authorities
- **Public Blockchain:** All trades are on-chain (public)

---

## Future Considerations

### Potential Enhancements (Non-Custodial)

1. **Portfolio Tracking**
   - Read-only portfolio view
   - Aggregates positions from all providers
   - No custody involved

2. **Advanced Analytics**
   - PnL tracking
   - Trade history
   - Performance metrics
   - All read-only, no custody

3. **Social Features**
   - Copy trading (signals only, users execute)
   - Leaderboards (read-only)
   - No custody involved

---

## Public Statement

**AntiCEX is a non-custodial trading interface. We never hold, store, or control user funds. All trading happens directly from user wallets to DEXes and perp protocols via smart contracts. Users always maintain full control of their assets.**

---

## Resources

- **Architecture:** `docs/NON_CUSTODIAL_ARCHITECTURE.md`
- **Perps:** `docs/PERPS_OVERVIEW.md`
- **Code:** All transaction building returns data for user signature

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Non-Custodial ✅


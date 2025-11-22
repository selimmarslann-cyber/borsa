# AntiCEX - Advanced Features Documentation

**Route Optimization, MEV Protection, Market Orchestration & Risk Analysis**  
**Last Updated:** 2024

---

## Overview

AntiCEX includes advanced features for route optimization, MEV protection, market data orchestration, and token risk analysis - all while maintaining zero custody.

---

## FAZ 14: Advanced Route Engine & MEV Protection

### Route Optimizer

**Location:** `lib/engine/RouteOptimizer.ts`

**Purpose:** Aggregates routes from multiple DEXes and selects best route based on:
- **Price** (best output amount)
- **Gas Cost** (lowest gas)
- **Price Impact** (lowest slippage)
- **Speed** (fastest execution)

**Supported DEXes:**
- 1inch Aggregator (primary)
- Uniswap V2/V3
- PancakeSwap
- SushiSwap
- SyncSwap (zkSync Era)

**Features:**
- Multi-hop route calculation
- Gas fee optimization
- Auto-slippage adjustment
- Route comparison (best price, lowest gas, lowest impact, fastest)

### MEV Guard

**Location:** `lib/engine/MEVGuard.ts`

**Purpose:** Protects users from MEV attacks during swaps.

**Detected Threats:**
1. **Sandwich Attacks** - High price impact + high slippage
2. **Frontrunning** - Large trade size makes frontrunning profitable
3. **Gas Manipulation** - Unusually high gas prices
4. **Slippage Risk** - High slippage tolerance increases MEV risk

**Risk Assessment:**
- **Risk Levels:** Low, Medium, High, Critical
- **Risk Score:** 0-100 (higher = riskier)
- **Safe to Execute:** Boolean flag
- **Recommended Actions:** User guidance

**Mitigations:**
- Adjust slippage based on risk
- Recommend trade size reduction
- Suggest waiting for better conditions

---

## FAZ 15: Market Data Orchestrator & Risk Layer

### Market Data Orchestrator

**Location:** `lib/market/MarketOrchestrator.ts`

**Purpose:** Aggregates price data from multiple sources and calculates consensus.

**Price Sources:**
- **DexScreener** - DEX price aggregator
- **GeckoTerminal** - Multi-chain price feeds
- **1inch** - Swap aggregator prices
- **Chainlink** - (Future) Oracle prices

**Price Consensus:**
- **Median Price** - Stable reference price
- **Weighted Average** - Confidence-weighted average
- **Price Deviation** - Spread between sources
- **Overall Confidence** - Reliability score (0-1)
- **Recommended Price** - Best price to use

### Risk Analyzer

**Location:** `lib/market/RiskAnalyzer.ts`

**Purpose:** Analyzes tokens for various risks before trading.

**Risk Types:**
1. **Honeypot** - Token that can't be sold (honeypot.is API)
2. **Rugpull** - Token with high rugpull risk
3. **Liquidity Lock** - No locked liquidity (TeamFinance/Unicrypt)
4. **Owner Risk** - Owner can mint/pause/blacklist
5. **Fake Volume** - Volume spikes vs liquidity
6. **Low Liquidity** - Insufficient liquidity for trading

**Risk Assessment:**
- **Risk Score:** 0-100 (higher = riskier)
- **Risk Level:** Safe, Low, Medium, High, Critical
- **Findings:** Array of risk findings
- **Safe to Trade:** Boolean flag
- **Warnings:** User-facing warnings

---

## FAZ 16: Pro UI Overhaul

### TradingView Chart Integration

**Location:** `components/charts/TradingViewChart.tsx`

**Features:**
- Professional candlestick charts
- Multi-timeframe support (1m-1W)
- Binance-style dark theme
- Price scale and time scale customization

**Note:** Using `lightweight-charts` (TradingView requires license). Full TradingView integration possible with license.

### Advanced Futures UI

**Components:**
- **FuturesPnLChart** - PnL over time visualization
- **LiquidationBar** - Visual liquidation distance indicator
- **FundingCountdown** - Time until next funding payment

**Features:**
- Real-time PnL tracking
- Liquidation warning (visual bar)
- Funding rate display
- Position markers

### Multi-Wallet Support

**Location:** `lib/wallets/wallet-connector.ts`

**Supported Wallets:**
- **MetaMask** ✅
- **Coinbase Wallet** ✅
- **Rabby** ✅ (detection)
- **OKX Wallet** ✅ (detection)
- **Trust Wallet** ✅ (detection)
- **WalletConnect** ⏳ (integration pending)

**Features:**
- Auto-detect installed wallets
- Wallet selection UI
- Chain switching prompts
- Account/chain change listeners

### Global Cache Layer

**Location:** `lib/cache/global-cache.ts`

**Purpose:** Caches frequently accessed data to reduce API calls and latency.

**Cached Data:**
- Market data (30s TTL)
- Swap routes (10s TTL)
- Bridge routes (60s TTL)
- Market stats (5s TTL)

**Future:** Redis/Upstash integration for production scalability.

---

## API Endpoints

### Advanced Swap Quote

```
POST /api/swap/quote
Body: {
  chain, fromToken, toToken, amount, userAddress
}
Returns: {
  route: OptimizedSwapRoute,
  comparison: RouteComparison,
  mevAssessment: MEVRiskAssessment
}
```

### Price Consensus

```
GET /api/markets/price-consensus?chain=ethereum&tokenAddress=0x...
Returns: PriceConsensus
```

### Token Risk Assessment

```
GET /api/tokens/risk?chain=ethereum&tokenAddress=0x...
Returns: TokenRiskAssessment
```

---

## Usage Examples

### Route Optimization

```typescript
import { routeOptimizer } from '@/lib/engine/RouteOptimizer'

const comparison = await routeOptimizer.getBestRoute({
  chain: 'ethereum',
  fromToken: '0x...',
  toToken: '0x...',
  amount: '1000000000000000000',
})

// comparison.bestRoute - Best route selected
// comparison.criteria - Best by different criteria
```

### MEV Protection

```typescript
import { mevGuard } from '@/lib/engine/MEVGuard'

const assessment = await mevGuard.analyzeRoute(route)
if (!assessment.safeToExecute) {
  console.warn('MEV risk detected:', assessment.threats)
  // Show warnings to user
}
```

### Price Consensus

```typescript
import { marketOrchestrator } from '@/lib/market/MarketOrchestrator'

const consensus = await marketOrchestrator.getPriceConsensus(
  'ethereum',
  '0x...',
  '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' // USDC
)

// consensus.recommendedPrice - Best price to use
// consensus.confidence - Reliability score
```

### Risk Analysis

```typescript
import { riskAnalyzer } from '@/lib/market/RiskAnalyzer'

const assessment = await riskAnalyzer.analyzeToken('ethereum', '0x...')
if (!assessment.safeToTrade) {
  console.warn('Token risks:', assessment.findings)
  // Show warnings to user
}
```

---

## Best Practices

### Route Selection

1. **Always check MEV risk** before executing
2. **Use recommended slippage** from MEV guard
3. **Consider splitting large trades** if risk is high

### Price Usage

1. **Use consensus price** for better accuracy
2. **Check price deviation** - high deviation = unreliable
3. **Prefer median price** for stability

### Risk Management

1. **Always check token risk** before trading
2. **Avoid critical/high risk tokens**
3. **Show warnings to users** for medium risk

---

## Resources

- **Route Optimizer:** `lib/engine/RouteOptimizer.ts`
- **MEV Guard:** `lib/engine/MEVGuard.ts`
- **Market Orchestrator:** `lib/market/MarketOrchestrator.ts`
- **Risk Analyzer:** `lib/market/RiskAnalyzer.ts`
- **Global Cache:** `lib/cache/global-cache.ts`
- **Wallet Connector:** `lib/wallets/wallet-connector.ts`

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Advanced Features ✅


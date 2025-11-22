# AntiCEX - Multi-Chain Bridge Overview

**Non-Custodial Bridge Aggregator**  
**Last Updated:** 2024

---

## Overview

AntiCEX provides a **completely non-custodial** multi-chain bridge interface. We **never hold user funds**. All bridging happens directly from the user's wallet to audited bridge protocols (Stargate, Axelar, Socket, etc.).

**We do NOT build our own bridge. We only aggregate existing battle-tested bridges.**

---

## Architecture

### Bridge Aggregator

**Primary:** Socket API  
**Fallbacks:** Bungee, Stargate, Axelar (via Socket)

We use Socket's aggregation API which routes users through the best available bridge protocol based on:
- **Liquidity**
- **Fees**
- **Speed**
- **Security** (only audited protocols)

### Supported Protocols

- **Stargate** (LayerZero)
- **Axelar**
- **Socket**
- **Bungee**
- **Hop Protocol**
- **Across Protocol**
- **Orbiter Finance**

---

## How It Works

### User Flow

```
1. User connects wallet
   ↓
2. User selects:
   - From Network (e.g., Ethereum)
   - To Network (e.g., Arbitrum)
   - Token (e.g., USDT)
   - Amount
   ↓
3. System fetches best route from aggregator:
   - Protocol: Stargate (LayerZero)
   - Estimated received: 99.3 USDT
   - Fee: 0.7 USDT
   - Time: ~10 minutes
   ↓
4. User clicks "Bridge Now"
   ↓
5. User approves transaction in wallet
   ↓
6. Transaction sent from user's wallet to bridge protocol
   ↓
7. Bridge protocol handles cross-chain transfer
   ↓
8. Funds arrive at user's address on destination chain
```

### Technical Flow

```
User Request → Our API → Socket Aggregator API → Best Route Selected
                                                    ↓
User Wallet → Signs TX → Bridge Protocol Contract → Cross-Chain Transfer
                                                    ↓
Destination Chain → User's Wallet Address
```

---

## API Integration

### Socket API

**Base URL:** `https://api.socket.tech/v2`

**Endpoints Used:**
- `GET /supported/chains` - Get supported chains
- `GET /token-lists/{chainId}` - Get supported tokens
- `POST /quote` - Get best route for bridging

**Response Format:**
```json
{
  "result": {
    "routes": [{
      "routeId": "route-123",
      "protocolName": "Stargate",
      "fromAmount": "1000000000",
      "toAmount": "993000000",
      "txData": "...",
      "serviceTime": 600
    }]
  }
}
```

---

## API Endpoints

### Get Supported Chains
```
GET /api/bridge/chains
```

**Response:**
```json
{
  "chains": [
    {
      "chainId": 1,
      "name": "Ethereum",
      "nativeCurrency": { "name": "ETH", "symbol": "ETH", "decimals": 18 }
    }
  ]
}
```

### Get Supported Tokens
```
GET /api/bridge/tokens?chainId=1
```

**Response:**
```json
{
  "chainId": 1,
  "tokens": [
    {
      "address": "0x0000000000000000000000000000000000000000",
      "symbol": "ETH",
      "name": "Ethereum",
      "decimals": 18,
      "isNative": true
    }
  ]
}
```

### Get Bridge Quote
```
POST /api/bridge/quote
Body: {
  fromChainId: "ethereum",
  toChainId: "arbitrum",
  fromTokenAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  toTokenAddress: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
  amount: "1000000000",
  userAddress: "0x..."
}
```

**Response:**
```json
{
  "route": {
    "routeId": "route-123",
    "fromChain": "ethereum",
    "toChain": "arbitrum",
    "protocol": "stargate",
    "protocolName": "Stargate",
    "estimatedReceived": "99.3",
    "feeAmount": "0.7",
    "estimatedTime": 600,
    "txData": {
      "to": "0x...",
      "data": "0x...",
      "value": "0"
    }
  }
}
```

---

## Security & Risk

### Bridge Risks

**⚠️ Important Disclaimers:**

1. **Protocol Risk**
   - Bridge protocols carry smart contract risk
   - We only route through audited protocols
   - Users should research protocols before bridging

2. **Slippage Risk**
   - Actual received amount may differ from estimate
   - Due to price movements during transfer

3. **Time Risk**
   - Bridge transfers can take 10-30 minutes
   - Network congestion may delay transfers

4. **No Custody**
   - We never hold user funds
   - Funds go directly from user wallet to bridge protocol
   - User maintains full control

### What We Do

✅ Route through audited protocols only  
✅ Show estimated fees and time  
✅ Provide transaction data for user approval  
✅ Never hold or control user funds  

### What We Don't Do

❌ Build our own bridge  
❌ Hold user funds  
❌ Execute transactions on user's behalf  
❌ Guarantee bridge success (protocol risk)  

---

## Fee Structure

### Bridge Fees

- **Bridge Protocol Fee:** Varies by protocol (typically 0.1-0.5%)
- **Gas Fee:** Paid by user on source chain
- **Our Fee:** Currently **ZERO** (no platform fee)

### Future Fee Model

If we add a platform fee in the future:
- Option 1: Use aggregator's referral/partner model
- Option 2: Wrapper contract (requires careful custody analysis)

**Current Status:** Zero platform fee for maximum user benefit.

---

## UI Components

### BridgePage
- Main bridge interface
- Wallet connection
- Chain/token selection

### BridgeForm
- From/To chain selection
- Token selection
- Amount input
- Route display
- Bridge execution

### BridgeInfo
- Risk disclaimer
- Non-custodial guarantee
- Information about bridge protocols

---

## Supported Networks

- **Ethereum** (Mainnet)
- **Arbitrum**
- **Optimism**
- **Polygon**
- **Base**
- **zkSync Era**
- **BSC** (Binance Smart Chain)

---

## Supported Tokens

### Common Tokens

- **ETH** (native on L1/L2)
- **USDT** (Tether USD)
- **USDC** (USD Coin)
- **DAI** (Dai Stablecoin)

**Note:** Full token list fetched from aggregator API per chain.

---

## Error Handling

### Common Errors

1. **No Route Found**
   - Token pair not supported
   - Insufficient liquidity
   - Network not supported

2. **API Unavailable**
   - Aggregator API down
   - Rate limit exceeded
   - Fallback to cached routes (if available)

3. **Transaction Failed**
   - User rejected transaction
   - Insufficient gas
   - Token approval needed (for ERC20)

---

## Future Enhancements

1. **Bridge History**
   - Track user's bridge transactions
   - Status monitoring (pending/completed/failed)

2. **Multi-Bridge Comparison**
   - Show multiple route options
   - Compare fees and time

3. **Bridge Status Page**
   - Real-time bridge protocol status
   - Known issues and delays

4. **Gas Optimization**
   - Estimate gas costs
   - Suggest best time to bridge

---

## Resources

- **Bridge Client:** `lib/bridge/bridge-client.ts`
- **Config:** `lib/bridge/config.ts`
- **Types:** `types/bridge.ts`
- **UI:** `components/bridge/`

---

## Public Statement

**AntiCEX is a non-custodial bridge aggregator. We never hold, store, or control user funds. All bridging happens directly from user wallets to audited bridge protocols. Users always maintain full control of their assets.**

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Non-Custodial ✅


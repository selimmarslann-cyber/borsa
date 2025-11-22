# Referral System Documentation

**Last Updated:** 2024  
**Status:** Active - Non-Custodial Referral System

---

## Overview

The Nonex referral system allows users to earn rewards by referring others to the platform. The system is **completely non-custodial** - we only track referral relationships and fee share calculations. No user funds are held by the platform.

---

## Data Model

### Core Tables

1. **users**
   - `id` (UUID)
   - `walletAddress` (string, lowercase, unique)
   - `displayName` (optional)
   - `createdAt`, `updatedAt`

2. **referral_codes**
   - `id` (UUID)
   - `code` (string, unique, lowercase)
   - `ownerUserId` (FK → users.id)
   - `type`: "USER" | "INFLUENCER"
   - `tier`: "STANDARD" | "SILVER" | "GOLD" | "PLATINUM" | "PRO"
   - `createdAt`, `updatedAt`

3. **referral_relations**
   - `id` (UUID)
   - `inviterUserId` (FK → users.id)
   - `inviteeUserId` (FK → users.id)
   - `level`: 1 | 2 (L1 or L2 referral)
   - `sourceCodeId` (FK → referral_codes.id)
   - `createdAt`

4. **fee_events**
   - `id` (UUID)
   - `txHash` (string)
   - `userWallet` (string, lowercase)
   - `chainId` (number)
   - `feeTokenSymbol` (string)
   - `feeAmount` (decimal)
   - `createdAt`

5. **referral_balances**
   - `id` (UUID)
   - `userId` (FK → users.id)
   - `tokenSymbol` (string)
   - `totalEarned` (decimal)
   - `totalWithdrawn` (decimal)
   - `createdAt`, `updatedAt`

6. **influencer_applications**
   - `id` (UUID)
   - `userId` (FK → users.id)
   - `socials` (JSON)
   - `followersApprox` (number)
   - `note` (text)
   - `status`: "PENDING" | "APPROVED" | "REJECTED"
   - `createdAt`, `updatedAt`

---

## Reward Structure

### Base Rates
- **L1 (Level 1):** 5% of trading fees
- **L2 (Level 2):** 1% of trading fees

### Tier Multipliers (Influencers Only)
- **STANDARD:** 1.0x
- **SILVER:** 1.1x
- **GOLD:** 1.25x
- **PLATINUM:** 1.4x
- **PRO:** 1.5x

### Example Calculation

If User A (PRO influencer) refers User B, and User B refers User C:

- User C trades and pays $100 fee
- User B (L1) earns: $100 × 0.05 = $5
- User A (L2) earns: $100 × 0.01 × 1.5 = $1.50 (PRO multiplier applied)

---

## User Flow

### 1. New User Registration

1. User visits `nonex.com/?ref=CODE`
2. Referral code stored in localStorage
3. User connects wallet
4. System creates user account
5. Referral relation created if code is valid

### 2. Referral Link Sharing

1. User goes to `/referrals`
2. Copies referral link: `nonex.com/?ref=THEIR_CODE`
3. Shares with friends
4. Friends sign up using the link

### 3. Earnings Calculation

1. Referred user makes trades
2. Platform fee events recorded in `fee_events`
3. System computes rewards for L1 and L2 referrers
4. Rewards added to `referral_balances`
5. Users can view earnings in `/referrals` dashboard

---

## API Endpoints

### GET `/api/referral/summary?wallet=ADDRESS`
Returns referral summary for authenticated user.

**Response:**
```json
{
  "summary": {
    "code": "abc123",
    "level1Count": 5,
    "level2Count": 3,
    "totalEarned": 1250.50,
    "balances": [
      {
        "tokenSymbol": "USDT",
        "totalEarned": 1000.00,
        "totalWithdrawn": 0,
        "currentBalance": 1000.00
      }
    ]
  }
}
```

### GET `/api/referral/balance?wallet=ADDRESS`
Returns detailed balance breakdown.

### GET `/api/referral/relations?wallet=ADDRESS`
Returns list of referrals (L1 and L2).

### POST `/api/referral/register`
Registers user with referral code.

**Request:**
```json
{
  "walletAddress": "0x...",
  "referralCode": "abc123",
  "displayName": "Optional Name"
}
```

### POST `/api/referral/influencer/apply`
Submits influencer application.

**Request:**
```json
{
  "walletAddress": "0x...",
  "socials": {
    "twitter": "@username",
    "youtube": "channel_url",
    "tiktok": "@username"
  },
  "followersApprox": 10000,
  "note": "Additional info"
}
```

---

## Non-Custodial Principles

✅ **What We Track:**
- Wallet addresses (for user identification)
- Referral relationships (L1/L2)
- Fee share calculations (off-chain accounting)
- Application statuses

❌ **What We DON'T Track:**
- User balances (only fee share accounting)
- Deposits/withdrawals
- KYC/AML data
- Trading history beyond fee events

---

## Security & Bot Protection

1. **Rate Limiting:** API endpoints have rate limits (IP + userId)
2. **Self-Referral Prevention:** Users cannot refer themselves
3. **Duplicate Relations:** Only one L1 relation per user
4. **Bot Detection:** Basic heuristics for suspicious activity patterns

---

## Future Enhancements

- [ ] On-chain payout system
- [ ] Real-time WebSocket updates for earnings
- [ ] Advanced bot detection
- [ ] Multi-token price oracle for earnings display
- [ ] Referral analytics dashboard

---

## Testing

Run the seed script to create demo data:

```bash
npm run seed:referral
```

This creates:
- 5 sample users
- Referral relationships (L1/L2 chains)
- Fee events
- Computed referral rewards

---

## Resources

- **Type Definitions:** `types/referral.ts`
- **Database Layer:** `lib/db.ts` (referral section)
- **Services:** `lib/referral/`
- **API Routes:** `app/api/referral/`
- **UI:** `app/referrals/`


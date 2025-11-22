// Simple in-memory database for demo purposes
// In production, replace with actual database (PostgreSQL, MongoDB, etc.)

import type { MarketStats24h, Trade, MarketMetadata } from '@/types/market'
import type { Order } from '@/types/exchange'
import type { StopOrder } from '@/types/stop-order'
import type {
  User,
  ReferralCode,
  ReferralRelation,
  FeeEvent,
  ReferralBalance,
  ReferralPayout,
  InfluencerApplication,
  PayoutStatus,
} from '@/types/referral'

// In-memory stores
const marketStatsStore = new Map<string, MarketStats24h>()
const tradesStore: Trade[] = []
const marketsStore = new Map<string, MarketMetadata>()
const ordersStore = new Map<string, Order>() // Order store (key: order.id)
const stopOrdersStore = new Map<string, StopOrder>() // Stop order store (key: stopOrder.id)

// Market Stats CRUD
export const db = {
  // Market Stats
  getMarketStats: (symbol: string): MarketStats24h | undefined => {
    return marketStatsStore.get(symbol)
  },

  getAllMarketStats: (): MarketStats24h[] => {
    return Array.from(marketStatsStore.values())
  },

  upsertMarketStats: (stats: MarketStats24h): void => {
    marketStatsStore.set(stats.market_symbol, stats)
  },

  // Trades
  getTrades: (marketSymbol?: string, since?: Date): Trade[] => {
    let trades = tradesStore

    if (marketSymbol) {
      trades = trades.filter((t) => t.market_symbol === marketSymbol)
    }

    if (since) {
      trades = trades.filter((t) => t.timestamp >= since)
    }

    return trades.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  },

  addTrade: (trade: Trade): void => {
    tradesStore.push(trade)
    // In production, limit trades store size or use time-based cleanup
  },

  // Markets
  getMarket: (symbol: string): MarketMetadata | undefined => {
    return marketsStore.get(symbol)
  },

  getAllMarkets: (): MarketMetadata[] => {
    return Array.from(marketsStore.values()).filter((m) => m.active)
  },

  upsertMarket: (market: MarketMetadata): void => {
    marketsStore.set(market.symbol, market)
  },

  // Orders
  getOrder: (orderId: string): Order | undefined => {
    return ordersStore.get(orderId)
  },

  getOrders: (filters?: {
    userId?: string
    marketSymbol?: string
    status?: string | string[]
    side?: 'buy' | 'sell'
  }): Order[] => {
    let orders = Array.from(ordersStore.values())

    if (filters?.userId) {
      orders = orders.filter((o) => o.user_id === filters.userId)
    }

    if (filters?.marketSymbol) {
      orders = orders.filter((o) => o.market_symbol === filters.marketSymbol)
    }

    if (filters?.status) {
      const statuses = Array.isArray(filters.status) ? filters.status : [filters.status]
      orders = orders.filter((o) => statuses.includes(o.status))
    }

    if (filters?.side) {
      orders = orders.filter((o) => o.side === filters.side)
    }

    return orders.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
  },

  getOpenOrders: (marketSymbol?: string): Order[] => {
    return db.getOrders({
      status: ['open', 'partially_filled'],
      marketSymbol,
    })
  },

  createOrder: (order: Order): void => {
    ordersStore.set(order.id, order)
  },

  updateOrder: (orderId: string, updates: Partial<Order>): void => {
    const order = ordersStore.get(orderId)
    if (order) {
      ordersStore.set(orderId, { ...order, ...updates, updated_at: new Date() })
    }
  },

  // Stop Orders
  getStopOrder: (stopOrderId: string): StopOrder | undefined => {
    return stopOrdersStore.get(stopOrderId)
  },

  getStopOrders: (filters?: {
    userId?: string
    marketSymbol?: string
    status?: StopOrderStatus | StopOrderStatus[]
  }): StopOrder[] => {
    let stopOrders = Array.from(stopOrdersStore.values())

    if (filters?.userId) {
      stopOrders = stopOrders.filter((o) => o.user_id === filters.userId)
    }

    if (filters?.marketSymbol) {
      stopOrders = stopOrders.filter((o) => o.market_symbol === filters.marketSymbol)
    }

    if (filters?.status) {
      const statuses = Array.isArray(filters.status) ? filters.status : [filters.status]
      stopOrders = stopOrders.filter((o) => statuses.includes(o.status))
    }

    return stopOrders.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
  },

  getActiveStopOrders: (marketSymbol?: string): StopOrder[] => {
    return db.getStopOrders({
      status: 'active',
      marketSymbol,
    })
  },

  createStopOrder: (stopOrder: StopOrder): void => {
    stopOrdersStore.set(stopOrder.id, stopOrder)
  },

  updateStopOrder: (stopOrderId: string, updates: Partial<StopOrder>): void => {
    const stopOrder = stopOrdersStore.get(stopOrderId)
    if (stopOrder) {
      stopOrdersStore.set(stopOrderId, { ...stopOrder, ...updates, updated_at: new Date() })
    }
  },

  // ==================== REFERRAL SYSTEM ====================

  // Users
  getUserByWallet: (walletAddress: string): User | undefined => {
    return usersStore.get(walletAddress.toLowerCase())
  },

  getUserById: (userId: string): User | undefined => {
    return Array.from(usersStore.values()).find((u) => u.id === userId)
  },

  createUser: (user: User): void => {
    usersStore.set(user.walletAddress.toLowerCase(), user)
  },

  updateUser: (walletAddress: string, updates: Partial<User>): void => {
    const user = usersStore.get(walletAddress.toLowerCase())
    if (user) {
      usersStore.set(walletAddress.toLowerCase(), { ...user, ...updates, updatedAt: new Date() })
    }
  },

  // Referral Codes
  getReferralCode: (code: string): ReferralCode | undefined => {
    return referralCodesStore.get(code.toLowerCase())
  },

  getReferralCodesByCode: (code: string): ReferralCode[] => {
    const found = referralCodesStore.get(code.toUpperCase())
    return found ? [found] : []
  },

  getReferralCodesByUser: (userId: string, type?: ReferralCode['type']): ReferralCode[] => {
    let codes = Array.from(referralCodesStore.values()).filter((c) => c.ownerUserId === userId)
    if (type) {
      codes = codes.filter((c) => c.type === type)
    }
    return codes
  },

  createReferralCode: (code: ReferralCode): void => {
    referralCodesStore.set(code.code.toLowerCase(), code)
  },

  updateReferralCode: (codeId: string, updates: Partial<ReferralCode>): void => {
    const code = Array.from(referralCodesStore.values()).find((c) => c.id === codeId)
    if (code) {
      referralCodesStore.set(code.code.toLowerCase(), { ...code, ...updates, updatedAt: new Date() })
    }
  },

  // Referral Relations
  getReferralRelation: (relationId: string): ReferralRelation | undefined => {
    return referralRelationsStore.get(relationId)
  },

  getReferralRelationsByInviter: (inviterUserId: string, level?: 1 | 2): ReferralRelation[] => {
    let relations = Array.from(referralRelationsStore.values()).filter(
      (r) => r.inviterUserId === inviterUserId
    )
    if (level) {
      relations = relations.filter((r) => r.level === level)
    }
    return relations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  getReferralRelationsByInvitee: (inviteeUserId: string, level?: 1 | 2): ReferralRelation[] => {
    let relations = Array.from(referralRelationsStore.values()).filter(
      (r) => r.inviteeUserId === inviteeUserId
    )
    if (level) {
      relations = relations.filter((r) => r.level === level)
    }
    return relations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  createReferralRelation: (relation: ReferralRelation): void => {
    referralRelationsStore.set(relation.id, relation)
  },

  // Fee Events
  getFeeEvent: (eventId: string): FeeEvent | undefined => {
    return feeEventsStore.get(eventId)
  },

  getFeeEventsByUser: (userWallet: string, since?: Date): FeeEvent[] => {
    let events = Array.from(feeEventsStore.values()).filter(
      (e) => e.userWallet.toLowerCase() === userWallet.toLowerCase()
    )
    if (since) {
      events = events.filter((e) => e.createdAt >= since)
    }
    return events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  createFeeEvent: (event: FeeEvent): void => {
    feeEventsStore.set(event.id, event)
  },

  // Referral Balances
  getReferralBalance: (userId: string, tokenSymbol: string): ReferralBalance | undefined => {
    return referralBalancesStore.get(`${userId}-${tokenSymbol}`.toUpperCase())
  },

  getReferralBalancesByUser: (userId: string): ReferralBalance[] => {
    return Array.from(referralBalancesStore.values())
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  },

  upsertReferralBalance: (balance: ReferralBalance): void => {
    const key = `${balance.userId}-${balance.tokenSymbol}`.toUpperCase()
    referralBalancesStore.set(key, balance)
  },

  // Referral Payouts
  getReferralPayout: (payoutId: string): ReferralPayout | undefined => {
    return referralPayoutsStore.get(payoutId)
  },

  getReferralPayoutsByUser: (userId: string, status?: PayoutStatus): ReferralPayout[] => {
    let payouts = Array.from(referralPayoutsStore.values()).filter((p) => p.userId === userId)
    if (status) {
      payouts = payouts.filter((p) => p.status === status)
    }
    return payouts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  createReferralPayout: (payout: ReferralPayout): void => {
    referralPayoutsStore.set(payout.id, payout)
  },

  updateReferralPayout: (payoutId: string, updates: Partial<ReferralPayout>): void => {
    const payout = referralPayoutsStore.get(payoutId)
    if (payout) {
      referralPayoutsStore.set(payoutId, { ...payout, ...updates })
    }
  },

  // Influencer Applications
  getInfluencerApplication: (appId: string): InfluencerApplication | undefined => {
    return influencerApplicationsStore.get(appId)
  },

  getInfluencerApplicationByUser: (userId: string): InfluencerApplication | undefined => {
    return Array.from(influencerApplicationsStore.values()).find((a) => a.userId === userId)
  },

  getInfluencerApplicationsByUserId: (userId: string): InfluencerApplication[] => {
    return Array.from(influencerApplicationsStore.values()).filter((a) => a.userId === userId)
  },

  getAllInfluencerApplications: (
    status?: InfluencerApplication['status']
  ): InfluencerApplication[] => {
    let apps = Array.from(influencerApplicationsStore.values())
    if (status) {
      apps = apps.filter((a) => a.status === status)
    }
    return apps.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  createInfluencerApplication: (application: InfluencerApplication): void => {
    influencerApplicationsStore.set(application.id, application)
  },

  updateInfluencerApplication: (
    appId: string,
    updates: Partial<InfluencerApplication>
  ): void => {
    const app = influencerApplicationsStore.get(appId)
    if (app) {
      influencerApplicationsStore.set(appId, { ...app, ...updates, updatedAt: new Date() })
    }
  },
}


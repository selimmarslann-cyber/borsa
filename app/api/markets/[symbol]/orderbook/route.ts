// Orderbook API - Real orderbook from open orders
// GET /api/markets/[symbol]/orderbook

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orderbookEngine } from '@/lib/server/orderbook-engine'
import { cache } from '@/lib/server/cache'
import { WSPublisher } from '@/lib/server/websocket-publisher'
import type { Orderbook, OrderbookEntry } from '@/types/market'

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const { symbol } = params
    const marketSymbol = decodeURIComponent(symbol)
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '50')

    // Get open and partially filled orders for this market
    const openOrders = db.getOpenOrders(marketSymbol)

    // Separate bids (buy orders) and asks (sell orders)
    const bids = openOrders.filter((o) => o.side === 'buy' && o.price)
    const asks = openOrders.filter((o) => o.side === 'sell' && o.price)

    // Aggregate by price level (GROUP BY price)
    const bidMap = new Map<number, { price: number; quantity: number }>()
    const askMap = new Map<number, { price: number; quantity: number }>()

    // Aggregate bids (sum remaining quantities at each price)
    for (const order of bids) {
      if (!order.price) continue
      const remainingQuantity = order.quantity - order.filled_quantity
      if (remainingQuantity <= 0) continue

      const existing = bidMap.get(order.price)
      if (existing) {
        existing.quantity += remainingQuantity
      } else {
        bidMap.set(order.price, { price: order.price, quantity: remainingQuantity })
      }
    }

    // Aggregate asks (sum remaining quantities at each price)
    for (const order of asks) {
      if (!order.price) continue
      const remainingQuantity = order.quantity - order.filled_quantity
      if (remainingQuantity <= 0) continue

      const existing = askMap.get(order.price)
      if (existing) {
        existing.quantity += remainingQuantity
      } else {
        askMap.set(order.price, { price: order.price, quantity: remainingQuantity })
      }
    }

    // Convert to arrays and sort
    // Bids: sort by price DESC (highest first)
    const bidLevels: OrderbookEntry[] = Array.from(bidMap.values())
      .sort((a, b) => b.price - a.price)
      .slice(0, limit)
      .map((level) => ({
        price: level.price,
        amount: level.quantity,
        total: 0, // Will calculate cumulative total below
      }))

    // Asks: sort by price ASC (lowest first)
    const askLevels: OrderbookEntry[] = Array.from(askMap.values())
      .sort((a, b) => a.price - b.price)
      .slice(0, limit)
      .map((level) => ({
        price: level.price,
        amount: level.quantity,
        total: 0, // Will calculate cumulative total below
      }))

    // Calculate cumulative totals (for depth visualization)
    let bidCumulative = 0
    const bidsWithTotal = bidLevels.map((bid) => {
      bidCumulative += bid.amount
      return { ...bid, total: bidCumulative }
    })

    let askCumulative = 0
    const asksWithTotal = askLevels.map((ask) => {
      askCumulative += ask.amount
      return { ...ask, total: askCumulative }
    })

    // Calculate best prices
    const bestBidPrice = bidsWithTotal.length > 0 ? bidsWithTotal[0].price : undefined
    const bestAskPrice = asksWithTotal.length > 0 ? asksWithTotal[0].price : undefined

    // Calculate liquidity (within 2% of last price)
    const stats = db.getMarketStats(marketSymbol)
    const currentPrice = stats?.last_price || 0
    let bidLiquidityUsd = 0
    let askLiquidityUsd = 0

    if (bestBidPrice && currentPrice > 0) {
      const minBidPrice = currentPrice * 0.98 // 2% below
      for (const bid of bidsWithTotal) {
        if (bid.price >= minBidPrice) {
          bidLiquidityUsd += bid.price * bid.amount
        } else {
          break
        }
      }
    }

    if (bestAskPrice && currentPrice > 0) {
      const maxAskPrice = currentPrice * 1.02 // 2% above
      for (const ask of asksWithTotal) {
        if (ask.price <= maxAskPrice) {
          askLiquidityUsd += ask.price * ask.amount
        } else {
          break
        }
      }
    }

    // Update orderbook engine
    orderbookEngine.updateFromOrders(marketSymbol, bids, asks)

    // Get snapshot from engine (with version)
    const snapshot = orderbookEngine.getSnapshot(marketSymbol, limit)
    const version = snapshot?.version || 0

    // Convert to OrderbookEntry format
    const bidsEntries: OrderbookEntry[] = bidsWithTotal.map((bid, index) => ({
      price: bid.price,
      amount: bid.amount,
      total: bid.total,
    }))

    const asksEntries: OrderbookEntry[] = asksWithTotal.map((ask, index) => ({
      price: ask.price,
      amount: ask.amount,
      total: ask.total,
    }))

    const orderbook: Orderbook = {
      bids: bidsEntries,
      asks: asksEntries,
      bestBidPrice,
      bestAskPrice,
      bidLiquidityUsd,
      askLiquidityUsd,
    }

    // Cache orderbook snapshot
    cache.setOrderbookSnapshot(marketSymbol, {
      bids: bidsEntries,
      asks: asksEntries,
      version,
    })

    // Check if snapshot requested via query param
    const isSnapshot = searchParams.get('snapshot') === 'true'
    if (isSnapshot) {
      // Send snapshot via WebSocket (if clients are subscribed)
      if (snapshot) {
        WSPublisher.publishOrderbookSnapshot(
          marketSymbol,
          snapshot.bids.map(([p, q]) => ({ price: p, amount: q })),
          snapshot.asks.map(([p, q]) => ({ price: p, amount: q })),
          version
        )
      }
    }

    return NextResponse.json({
      ...orderbook,
      version, // Include version in response
    })
  } catch (error) {
    console.error('Error fetching orderbook:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orderbook' },
      { status: 500 }
    )
  }
}

function generateDemoOrderbook(currentPrice: number): Orderbook {
  const bids: Array<{ price: number; amount: number }> = []
  const asks: Array<{ price: number; amount: number }> = []

  // Generate 20 levels of bids (below current price)
  for (let i = 20; i > 0; i--) {
    const price = currentPrice * (1 - (i * 0.001))
    const amount = Math.random() * 10 + 1
    bids.push({ price: parseFloat(price.toFixed(8)), amount: parseFloat(amount.toFixed(8)) })
  }

  // Generate 20 levels of asks (above current price)
  for (let i = 1; i <= 20; i++) {
    const price = currentPrice * (1 + (i * 0.001))
    const amount = Math.random() * 10 + 1
    asks.push({ price: parseFloat(price.toFixed(8)), amount: parseFloat(amount.toFixed(8)) })
  }

  // Sort bids descending, asks ascending
  bids.sort((a, b) => b.price - a.price)
  asks.sort((a, b) => a.price - b.price)

  // Calculate cumulative totals
  let bidTotal = 0
  const bidsWithTotal = bids.map((bid) => {
    bidTotal += bid.amount
    return { ...bid, total: bidTotal }
  })

  let askTotal = 0
  const asksWithTotal = asks.map((ask) => {
    askTotal += ask.amount
    return { ...ask, total: askTotal }
  })

  // Calculate best prices
  const bestBidPrice = bidsWithTotal.length > 0 ? bidsWithTotal[0].price : undefined
  const bestAskPrice = asksWithTotal.length > 0 ? asksWithTotal[0].price : undefined

  // Calculate liquidity (within 2% of current price)
  let bidLiquidityUsd = 0
  let askLiquidityUsd = 0

  if (bestBidPrice && currentPrice > 0) {
    const minBidPrice = currentPrice * 0.98 // 2% below
    for (const bid of bidsWithTotal) {
      if (bid.price >= minBidPrice) {
        bidLiquidityUsd += bid.price * bid.amount
      } else {
        break
      }
    }
  }

  if (bestAskPrice && currentPrice > 0) {
    const maxAskPrice = currentPrice * 1.02 // 2% above
    for (const ask of asksWithTotal) {
      if (ask.price <= maxAskPrice) {
        askLiquidityUsd += ask.price * ask.amount
      } else {
        break
      }
    }
  }

  return {
    bids: bidsWithTotal,
    asks: asksWithTotal,
    bestBidPrice,
    bestAskPrice,
    bidLiquidityUsd,
    askLiquidityUsd,
  }
}


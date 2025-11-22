// Orderbook API Endpoint
// Returns orderbook data from Binance or simulated data

import { NextRequest, NextResponse } from 'next/server'

interface BinanceDepthResponse {
  lastUpdateId: number
  bids: [string, string][]  // [price, quantity]
  asks: [string, string][]  // [price, quantity]
}

/**
 * GET /api/markets/orderbook
 * 
 * Query params:
 * - symbol: string (e.g., "BTCUSDT")
 * - limit?: number (default: 50)
 * 
 * Returns:
 * - HTTP 200 with orderbook data
 * - Falls back to simulated data if Binance fails
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const symbolParam = searchParams.get('symbol')
    const limitParam = parseInt(searchParams.get('limit') || '50')

    if (!symbolParam) {
      return NextResponse.json(
        { error: 'symbol parameter is required' },
        { status: 400 }
      )
    }

    // Normalize symbol (remove "/" if present)
    const symbol = symbolParam.replace('/', '').toUpperCase()
    const limit = Math.min(Math.max(limitParam, 5), 100) // Clamp between 5 and 100

    // Try Binance API first
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=${limit}`,
        {
          headers: {
            Accept: 'application/json',
          },
          cache: 'no-store',
          next: { revalidate: 0 },
        }
      )

      if (response.ok) {
        const data: BinanceDepthResponse = await response.json()

        // Normalize Binance response
        const bids = data.bids
          .slice(0, limit)
          .map(([price, quantity]) => ({
            price: parseFloat(price),
            amount: parseFloat(quantity),
            total: 0, // Will be calculated client-side
          }))
          .sort((a, b) => b.price - a.price) // Descending

        const asks = data.asks
          .slice(0, limit)
          .map(([price, quantity]) => ({
            price: parseFloat(price),
            amount: parseFloat(quantity),
            total: 0, // Will be calculated client-side
          }))
          .sort((a, b) => a.price - b.price) // Ascending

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

        return NextResponse.json({
          symbol,
          bids: bidsWithTotal,
          asks: asksWithTotal,
          lastPrice: bidsWithTotal[0]?.price || asksWithTotal[0]?.price || 0,
          timestamp: Date.now(),
        })
      }
    } catch (error) {
      console.warn('Binance orderbook API failed, using simulated data:', error)
    }

    // Fallback: Generate simulated orderbook
    const lastPrice = await getLastPrice(symbol)
    const simulated = generateSimulatedOrderbook(lastPrice, limit)

    return NextResponse.json({
      symbol,
      bids: simulated.bids,
      asks: simulated.asks,
      lastPrice: simulated.lastPrice,
      timestamp: Date.now(),
      simulated: true, // Flag to indicate simulated data
    })
  } catch (error) {
    console.error('Error fetching orderbook:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orderbook' },
      { status: 500 }
    )
  }
}

/**
 * Get last price from Binance ticker (for simulated orderbook)
 */
async function getLastPrice(symbol: string): Promise<number> {
  try {
    const response = await fetch(
      `https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`,
      {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      }
    )

    if (response.ok) {
      const data = await response.json()
      return parseFloat(data.price)
    }
  } catch (error) {
    console.warn('Failed to fetch last price, using default:', error)
  }

  // Default fallback price
  return 50000 // Default BTC price
}

/**
 * Generate simulated orderbook around a price
 * Uses spread curve to create realistic depth
 */
function generateSimulatedOrderbook(lastPrice: number, limit: number) {
  const spread = lastPrice * 0.001 // 0.1% spread
  const bids: Array<{ price: number; amount: number; total: number }> = []
  const asks: Array<{ price: number; amount: number; total: number }> = []

  let bidTotal = 0
  let askTotal = 0

  // Generate bids (below last price)
  for (let i = 0; i < limit; i++) {
    const priceOffset = (limit - i) * (spread / limit)
    const price = lastPrice - priceOffset
    const amount = Math.random() * 10 + 0.1 // Random amount between 0.1 and 10.1
    bidTotal += amount

    bids.push({
      price: parseFloat(price.toFixed(8)),
      amount: parseFloat(amount.toFixed(8)),
      total: parseFloat(bidTotal.toFixed(8)),
    })
  }

  // Generate asks (above last price)
  for (let i = 0; i < limit; i++) {
    const priceOffset = (i + 1) * (spread / limit)
    const price = lastPrice + priceOffset
    const amount = Math.random() * 10 + 0.1
    askTotal += amount

    asks.push({
      price: parseFloat(price.toFixed(8)),
      amount: parseFloat(amount.toFixed(8)),
      total: parseFloat(askTotal.toFixed(8)),
    })
  }

  return {
    bids: bids.sort((a, b) => b.price - a.price), // Descending
    asks: asks.sort((a, b) => a.price - b.price), // Ascending
    lastPrice,
  }
}


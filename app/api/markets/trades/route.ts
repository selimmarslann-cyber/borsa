// Recent Trades API Endpoint
// Returns recent trades from Binance or simulated data

import { NextRequest, NextResponse } from 'next/server'

interface BinanceTrade {
  0: number  // Trade ID
  1: string  // Price
  2: string  // Quantity
  3: number  // Time
  4: boolean // Is buyer maker
  5: boolean // Ignore
}

/**
 * GET /api/markets/trades
 * 
 * Query params:
 * - symbol: string (e.g., "BTCUSDT")
 * - limit?: number (default: 50)
 * 
 * Returns:
 * - HTTP 200 with recent trades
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
    const limit = Math.min(Math.max(limitParam, 10), 100) // Clamp between 10 and 100

    // Try Binance API first
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/trades?symbol=${symbol}&limit=${limit}`,
        {
          headers: {
            Accept: 'application/json',
          },
          cache: 'no-store',
          next: { revalidate: 0 },
        }
      )

      if (response.ok) {
        const data: BinanceTrade[] = await response.json()

        // Normalize Binance response
        const trades = data.map((trade, index) => ({
          id: `trade-${trade[0]}-${index}`,
          price: parseFloat(trade[1]),
          quantity: parseFloat(trade[2]),
          side: trade[4] ? 'sell' : 'buy', // If buyer is maker, it's a sell
          timestamp: new Date(trade[3]).toISOString(),
          time: trade[3],
        }))

        // Sort by time descending (newest first)
        trades.sort((a, b) => b.time - a.time)

        return NextResponse.json({
          symbol,
          trades,
          timestamp: Date.now(),
        })
      }
    } catch (error) {
      console.warn('Binance trades API failed, using simulated data:', error)
    }

    // Fallback: Generate simulated trades
    const lastPrice = await getLastPrice(symbol)
    const simulated = generateSimulatedTrades(lastPrice, limit)

    return NextResponse.json({
      symbol,
      trades: simulated,
      timestamp: Date.now(),
      simulated: true, // Flag to indicate simulated data
    })
  } catch (error) {
    console.error('Error fetching trades:', error)
    return NextResponse.json(
      { error: 'Failed to fetch trades' },
      { status: 500 }
    )
  }
}

/**
 * Get last price from Binance ticker (for simulated trades)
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
 * Generate simulated recent trades
 * Creates realistic trade history with random prices and sides
 */
function generateSimulatedTrades(lastPrice: number, limit: number) {
  const trades = []
  const now = Date.now()

  for (let i = 0; i < limit; i++) {
    // Random price within 0.5% of last price
    const priceVariation = (Math.random() - 0.5) * 0.005
    const price = lastPrice * (1 + priceVariation)

    // Random side (60% buy, 40% sell for realistic distribution)
    const side = Math.random() > 0.4 ? 'buy' : 'sell'

    // Random quantity
    const quantity = Math.random() * 5 + 0.01

    // Time decreases (newest first)
    const time = now - (i * 1000) // 1 second apart

    trades.push({
      id: `trade-sim-${time}-${i}`,
      price: parseFloat(price.toFixed(8)),
      quantity: parseFloat(quantity.toFixed(8)),
      side,
      timestamp: new Date(time).toISOString(),
      time,
    })
  }

  return trades.sort((a, b) => b.time - a.time) // Newest first
}


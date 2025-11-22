// Seed script to populate demo data for markets, trades, and stats
// Updated with production-ready models (id, marketId, status, executedAt)

import { db } from '../lib/db'
import { calculate24hStats } from '../lib/ohlc'
import type { MarketMetadata, Trade, MarketStats24h, MarketStatus } from '../types/market'

// Helper to generate simple UUID-like ID
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Demo markets with id and status
const DEMO_MARKETS: MarketMetadata[] = [
  {
    id: generateId('market'),
    symbol: 'NOP/USDT',
    base_symbol: 'NOP',
    quote_symbol: 'USDT',
    name: 'Noop Token',
    status: 'active',
    active: true, // Backward compatibility
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: generateId('market'),
    symbol: 'ABC/USDT',
    base_symbol: 'ABC',
    quote_symbol: 'USDT',
    name: 'ABC Token',
    status: 'active',
    active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: generateId('market'),
    symbol: 'TEST/USDT',
    base_symbol: 'TEST',
    quote_symbol: 'USDT',
    name: 'Test Token',
    status: 'active',
    active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: generateId('market'),
    symbol: 'BTC/USDT',
    base_symbol: 'BTC',
    quote_symbol: 'USDT',
    name: 'Bitcoin',
    status: 'active',
    active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: generateId('market'),
    symbol: 'ETH/USDT',
    base_symbol: 'ETH',
    quote_symbol: 'USDT',
    name: 'Ethereum',
    status: 'active',
    active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
]

// Base prices for demo
const BASE_PRICES: Record<string, number> = {
  'NOP/USDT': 1.5,
  'ABC/USDT': 2.0,
  'TEST/USDT': 0.5,
  'BTC/USDT': 45000,
  'ETH/USDT': 2800,
}

/**
 * Generate trades for a market with production-ready fields
 */
function generateTrades(
  marketId: string,
  marketSymbol: string,
  count: number = 500
): Trade[] {
  const basePrice = BASE_PRICES[marketSymbol] || 1.0
  const trades: Trade[] = []
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000

  let currentPrice = basePrice
  let tradeId = 1

  // Generate trades over last 24 hours
  for (let i = 0; i < count; i++) {
    const timeAgo = Math.random() * dayMs
    const executedAt = new Date(now - timeAgo)
    const timestamp = executedAt // Alias for backward compatibility

    // Random walk price
    const changePercent = (Math.random() - 0.5) * 0.02 // ±1% change
    currentPrice = Math.max(0.0001, currentPrice * (1 + changePercent))

    // Random quantity
    const quantity = Math.random() * 10 + 0.1

    // Random side (buy/sell)
    const side = Math.random() > 0.5 ? 'buy' : 'sell'

    trades.push({
      id: generateId('trade'),
      market_id: marketId,
      market_symbol: marketSymbol,
      price: currentPrice,
      quantity,
      timestamp,
      executed_at: executedAt,
      side,
    })
  }

  return trades.sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime())
}

async function seedData() {
  console.log('🌱 Seeding demo data...')

  // Seed markets
  console.log('Adding markets...')
  for (const market of DEMO_MARKETS) {
    db.upsertMarket(market)
  }
  console.log(`✅ Added ${DEMO_MARKETS.length} markets`)

  // Seed trades (with marketId reference)
  console.log('Generating trades...')
  let totalTrades = 0
  for (const market of DEMO_MARKETS) {
    const trades = generateTrades(market.id, market.symbol, 500)
    for (const trade of trades) {
      db.addTrade(trade)
    }
    totalTrades += trades.length
  }
  console.log(`✅ Generated ${totalTrades} trades`)

  // Calculate and seed 24h stats
  console.log('Calculating 24h stats...')
  for (const market of DEMO_MARKETS) {
    const trades = db.getTrades(market.symbol)
    const stats = calculate24hStats(market.symbol, trades)

    const marketStats: MarketStats24h = {
      id: `${market.symbol}-stats`,
      market_symbol: market.symbol,
      base_symbol: market.base_symbol,
      quote_symbol: market.quote_symbol,
      ...stats,
      updated_at: new Date(),
    }

    db.upsertMarketStats(marketStats)
  }
  console.log('✅ Calculated 24h stats for all markets')

  console.log('\n🎉 Demo data seeded successfully!')
  console.log('\nYou can now:')
  console.log('  - Run "npm run dev" to start the development server')
  console.log('  - Visit http://localhost:3000/trade to see the trading interface')
  console.log('  - Run "npm run recompute-stats" to recalculate 24h stats')
}

// Run if executed directly (via tsx)
seedData().catch((error) => {
  console.error('Error seeding data:', error)
  process.exit(1)
})

export { seedData }


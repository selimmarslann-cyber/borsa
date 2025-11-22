// Sync Top Tokens Script
// Fetches top 100 tokens and their pools, updates registry

import { coingeckoClient } from './external/CoingeckoClient'
import { dexscreenerClient } from './external/DexScreenerClient'
import { tokenRegistry } from './TokenRegistry'
import { poolRegistry } from './PoolRegistry'

/**
 * Sync top 100 tokens and their pools
 */
export async function syncTopTokensAndPools() {
  console.log('Starting token and pool sync...')

  try {
    // 1. Fetch top 100 tokens from CoinGecko
    console.log('Fetching top 100 tokens from CoinGecko...')
    const topTokens = await coingeckoClient.fetchTop100Tokens()
    console.log(`Fetched ${topTokens.length} tokens`)

    // 2. Update TokenRegistry
    tokenRegistry.setTokens(topTokens)
    console.log('TokenRegistry updated')

    // 3. Fetch pools for all tokens
    console.log('Fetching pools for tokens...')
    const symbols = topTokens.map((t) => t.symbol)
    const poolsMap = await dexscreenerClient.fetchPoolsForTokens(symbols)

    // 4. Flatten pools and update PoolRegistry
    const allPools: Array<import('./types').PoolEntry> = []
    for (const [symbol, pools] of poolsMap.entries()) {
      allPools.push(...pools)
    }
    console.log(`Fetched ${allPools.length} pools`)

    poolRegistry.setPools(allPools)
    console.log('PoolRegistry updated')

    console.log('✅ Sync completed successfully!')
    console.log(`   Tokens: ${tokenRegistry.getCount()}`)
    console.log(`   Pools: ${poolRegistry.getCount()}`)

    return {
      success: true,
      tokenCount: tokenRegistry.getCount(),
      poolCount: poolRegistry.getCount(),
    }
  } catch (error) {
    console.error('❌ Sync failed:', error)
    throw error
  }
}

/**
 * Quick sync (if running as script)
 */
if (require.main === module) {
  syncTopTokensAndPools()
    .then(() => {
      console.log('Sync script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Sync script failed:', error)
      process.exit(1)
    })
}


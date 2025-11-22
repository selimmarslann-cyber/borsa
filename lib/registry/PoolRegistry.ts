// Pool Registry
// In-memory storage for DEX pools/pairs

import type { PoolEntry } from './types'

/**
 * Pool Registry
 * Stores DEX pools/pairs for tokens
 */
export class PoolRegistry {
  private pools: PoolEntry[] = []
  private poolsByToken: Map<string, PoolEntry[]> = new Map()
  private poolsByChain: Map<number, PoolEntry[]> = new Map()
  private poolsById: Map<string, PoolEntry> = new Map()

  /**
   * Set pools (from sync script)
   */
  setPools(pools: PoolEntry[]): void {
    this.pools = pools
    this.poolsByToken.clear()
    this.poolsByChain.clear()
    this.poolsById.clear()

    for (const pool of pools) {
      // Index by token symbol (base or quote)
      const baseSymbol = pool.baseToken.symbol.toUpperCase()
      const quoteSymbol = pool.quoteToken.symbol.toUpperCase()

      if (!this.poolsByToken.has(baseSymbol)) {
        this.poolsByToken.set(baseSymbol, [])
      }
      if (!this.poolsByToken.has(quoteSymbol)) {
        this.poolsByToken.set(quoteSymbol, [])
      }

      this.poolsByToken.get(baseSymbol)!.push(pool)
      this.poolsByToken.get(quoteSymbol)!.push(pool)

      // Index by chain
      if (!this.poolsByChain.has(pool.chainId)) {
        this.poolsByChain.set(pool.chainId, [])
      }
      this.poolsByChain.get(pool.chainId)!.push(pool)

      // Index by ID
      this.poolsById.set(pool.id, pool)
    }

    console.log(`PoolRegistry: Set ${pools.length} pools`)
  }

  /**
   * Add pools (append to existing)
   */
  addPools(pools: PoolEntry[]): void {
    this.setPools([...this.pools, ...pools])
  }

  /**
   * Get pools by token symbol
   */
  getPoolsByToken(symbol: string): PoolEntry[] {
    return this.poolsByToken.get(symbol.toUpperCase()) || []
  }

  /**
   * Get pools by chain ID
   */
  getPoolsByChain(chainId: number): PoolEntry[] {
    return this.poolsByChain.get(chainId) || []
  }

  /**
   * Get pool by ID
   */
  getPoolById(id: string): PoolEntry | undefined {
    return this.poolsById.get(id)
  }

  /**
   * Get best pool for a token (highest liquidity)
   */
  getBestPoolForToken(symbol: string): PoolEntry | undefined {
    const pools = this.getPoolsByToken(symbol)
    if (pools.length === 0) return undefined

    return pools.reduce((best, current) => {
      const bestLiquidity = best.liquidityUsd || 0
      const currentLiquidity = current.liquidityUsd || 0
      return currentLiquidity > bestLiquidity ? current : best
    }, pools[0])
  }

  /**
   * Get best pool for a token on a specific chain
   * Uses combined scoring: liquidity (70%) + volume (30%)
   */
  getBestPoolForTokenOnChain(symbol: string, chainId: number): PoolEntry | undefined {
    const pools = this.getPoolsByToken(symbol).filter(p => p.chainId === chainId)
    if (pools.length === 0) return undefined

    // Score pools: liquidity (70%) + volume (30%)
    const scoredPools = pools.map(pool => {
      const liquidity = pool.liquidityUsd || 0
      const volume = pool.volume24hUsd || 0
      
      // Normalize scores (0-1 range based on max values in this set)
      const maxLiquidity = Math.max(...pools.map(p => p.liquidityUsd || 0), 1)
      const maxVolume = Math.max(...pools.map(p => p.volume24hUsd || 0), 1)
      
      const liquidityScore = liquidity / maxLiquidity
      const volumeScore = volume / maxVolume
      
      // Combined score
      const score = (liquidityScore * 0.7) + (volumeScore * 0.3)
      
      return { pool, score }
    })

    // Return pool with highest score
    return scoredPools.reduce((best, current) => 
      current.score > best.score ? current : best
    ).pool
  }

  /**
   * Get best pool for a token across all chains or specific chain
   * Uses combined scoring: liquidity (70%) + volume (30%)
   */
  getBestPoolForTokenAdvanced(symbol: string, chainId?: number): PoolEntry | undefined {
    let pools = this.getPoolsByToken(symbol)
    
    // Filter by chain if specified
    if (chainId !== undefined) {
      pools = pools.filter(p => p.chainId === chainId)
    }
    
    if (pools.length === 0) return undefined

    // Score pools: liquidity (70%) + volume (30%)
    const scoredPools = pools.map(pool => {
      const liquidity = pool.liquidityUsd || 0
      const volume = pool.volume24hUsd || 0
      
      // Normalize scores (0-1 range based on max values in this set)
      const maxLiquidity = Math.max(...pools.map(p => p.liquidityUsd || 0), 1)
      const maxVolume = Math.max(...pools.map(p => p.volume24hUsd || 0), 1)
      
      const liquidityScore = liquidity / maxLiquidity
      const volumeScore = volume / maxVolume
      
      // Combined score (liquidity weighted more)
      const score = (liquidityScore * 0.7) + (volumeScore * 0.3)
      
      return { pool, score, liquidity, volume }
    })

    // Return pool with highest score
    return scoredPools.reduce((best, current) => 
      current.score > best.score ? current : best
    ).pool
  }

  /**
   * Get all pools
   */
  getPools(): PoolEntry[] {
    return [...this.pools]
  }

  /**
   * Check if registry is empty
   */
  isEmpty(): boolean {
    return this.pools.length === 0
  }

  /**
   * Get count
   */
  getCount(): number {
    return this.pools.length
  }
}

// Singleton instance
export const poolRegistry = new PoolRegistry()


// Token Registry
// In-memory storage for top 100 tokens

import type { TokenEntry } from './types'

/**
 * Token Registry
 * Stores top 100 tokens from CoinGecko
 */
export class TokenRegistry {
  private tokens: TokenEntry[] = []
  private tokensBySymbol: Map<string, TokenEntry> = new Map()
  private tokensById: Map<string, TokenEntry> = new Map()

  /**
   * Set tokens (from sync script)
   */
  setTokens(tokens: TokenEntry[]): void {
    this.tokens = tokens
    this.tokensBySymbol.clear()
    this.tokensById.clear()

    for (const token of tokens) {
      this.tokensBySymbol.set(token.symbol.toUpperCase(), token)
      this.tokensById.set(token.id, token)
    }

    console.log(`TokenRegistry: Set ${tokens.length} tokens`)
  }

  /**
   * Get all tokens
   */
  getTokens(): TokenEntry[] {
    return [...this.tokens]
  }

  /**
   * Get top N tokens (sorted by rank)
   */
  getTopTokens(limit: number = 100): TokenEntry[] {
    return this.tokens
      .filter((t) => t.rank !== undefined)
      .sort((a, b) => (a.rank || Infinity) - (b.rank || Infinity))
      .slice(0, limit)
  }

  /**
   * Get token by symbol
   */
  getTokenBySymbol(symbol: string): TokenEntry | undefined {
    return this.tokensBySymbol.get(symbol.toUpperCase())
  }

  /**
   * Get token by ID
   */
  getTokenById(id: string): TokenEntry | undefined {
    return this.tokensById.get(id)
  }

  /**
   * Check if registry is empty
   */
  isEmpty(): boolean {
    return this.tokens.length === 0
  }

  /**
   * Get count
   */
  getCount(): number {
    return this.tokens.length
  }
}

// Singleton instance
export const tokenRegistry = new TokenRegistry()


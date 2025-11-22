// Favorites Management Utilities
// Persists starred markets in localStorage with optional user profile sync

const FAVORITES_STORAGE_KEY = 'anticex_favorites'

/**
 * Get all favorite market IDs from localStorage
 */
export function getFavorites(): Set<string> {
  if (typeof window === 'undefined') {
    return new Set()
  }

  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!stored) {
      return new Set()
    }

    const favorites = JSON.parse(stored) as string[]
    return new Set(favorites)
  } catch (error) {
    console.error('Error reading favorites from localStorage:', error)
    return new Set()
  }
}

/**
 * Save favorites to localStorage
 */
export function saveFavorites(favorites: Set<string>): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    const array = Array.from(favorites)
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(array))
  } catch (error) {
    console.error('Error saving favorites to localStorage:', error)
  }
}

/**
 * Toggle favorite status for a market ID
 */
export function toggleFavorite(marketId: string): Set<string> {
  const favorites = getFavorites()
  
  if (favorites.has(marketId)) {
    favorites.delete(marketId)
  } else {
    favorites.add(marketId)
  }

  saveFavorites(favorites)
  return favorites
}

/**
 * Check if a market is favorited
 */
export function isFavorite(marketId: string): boolean {
  const favorites = getFavorites()
  return favorites.has(marketId)
}

/**
 * Clear all favorites
 */
export function clearFavorites(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.removeItem(FAVORITES_STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing favorites:', error)
  }
}

/**
 * Sync favorites with user profile (future implementation)
 * For now, this is a placeholder for when user authentication is added
 */
export async function syncFavoritesWithProfile(userId: string): Promise<void> {
  // TODO: Implement API call to sync favorites with user profile
  // This will be called when user logs in with wallet
  console.log('Syncing favorites with profile for user:', userId)
}


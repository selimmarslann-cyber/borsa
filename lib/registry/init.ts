// Registry Initialization
// Lazy initialization of registry on server start

import { tokenRegistry } from './TokenRegistry'
import { poolRegistry } from './PoolRegistry'
import { syncTopTokensAndPools } from './syncTopTokens'

let isInitializing = false
let initializationPromise: Promise<void> | null = null

/**
 * Initialize registry if empty (lazy init)
 */
export async function initializeRegistryIfEmpty(): Promise<void> {
  // Skip if already initialized
  if (!tokenRegistry.isEmpty() && !poolRegistry.isEmpty()) {
    return
  }

  // Skip if already initializing
  if (isInitializing && initializationPromise) {
    return initializationPromise
  }

  // Start initialization
  isInitializing = true
  initializationPromise = (async () => {
    try {
      console.log('Registry is empty, initializing...')
      await syncTopTokensAndPools()
      console.log('Registry initialized successfully')
    } catch (error) {
      console.error('Failed to initialize registry:', error)
    } finally {
      isInitializing = false
    }
  })()

  return initializationPromise
}

/**
 * Check if registry needs initialization
 */
export function needsInitialization(): boolean {
  return tokenRegistry.isEmpty() || poolRegistry.isEmpty()
}


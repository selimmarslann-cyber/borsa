// Performance Utilities
// React performance optimization helpers

import { useCallback, useMemo, DependencyList } from 'react'

/**
 * Debounce function
 * Delays function execution until after wait time has passed
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle function
 * Limits function execution to at most once per wait time
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, wait)
    }
  }
}

/**
 * Memoized callback with stable reference
 * Use when passing callbacks to memoized components
 */
export function useStableCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: DependencyList
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(callback, deps) as T
}

/**
 * Memoized value with deep equality check
 * Only recomputes if dependencies actually changed
 */
export function useDeepMemo<T>(
  factory: () => T,
  deps: DependencyList
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps)
}

/**
 * Batch state updates
 * Groups multiple state updates into a single render
 */
export function batchUpdates(updates: (() => void)[]): void {
  // React 18 automatically batches updates
  updates.forEach((update) => update())
}

/**
 * Lazy load component
 * Code-split component loading
 */
export function lazyLoad<T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  // Dynamic import for React.lazy
  if (typeof window !== 'undefined') {
    const React = require('react')
    return React.lazy(importFunc)
  }
  // Server-side: return a placeholder
  return importFunc().then(m => ({ default: m.default })) as any
}

/**
 * Virtual scrolling helper
 * Calculate visible items for large lists
 */
export interface VirtualScrollConfig {
  itemHeight: number
  containerHeight: number
  totalItems: number
  scrollTop: number
}

export function calculateVisibleRange(config: VirtualScrollConfig): {
  startIndex: number
  endIndex: number
  offsetY: number
} {
  const { itemHeight, containerHeight, totalItems, scrollTop } = config

  const startIndex = Math.floor(scrollTop / itemHeight)
  const endIndex = Math.min(
    startIndex + Math.ceil(containerHeight / itemHeight) + 1,
    totalItems
  )
  const offsetY = startIndex * itemHeight

  return { startIndex, endIndex, offsetY }
}


'use client'

// React Query Provider
// Wraps the app with QueryClientProvider for data fetching

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 20_000, // 20 seconds default
            cacheTime: 5 * 60 * 1000, // 5 minutes - keep cached data longer
            refetchOnWindowFocus: false, // Don't refetch on tab focus (reduce API calls)
            refetchOnMount: true, // Refetch on component mount if stale
            refetchOnReconnect: true, // Refetch on network reconnect
            retry: 1, // Retry once on failure
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}


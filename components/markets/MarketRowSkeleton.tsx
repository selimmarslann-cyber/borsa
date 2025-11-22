// Market Row Skeleton Component
// Loading skeleton for market table rows
// Matches Binance/OKX loading patterns

'use client'

interface MarketRowSkeletonProps {
  count?: number
}

/**
 * Market Row Skeleton
 * 
 * Shows animated loading placeholders for market rows
 * Used during initial data fetch to prevent empty table flash
 */
export function MarketRowSkeleton({ count = 10 }: MarketRowSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <tr
          key={`skeleton-${index}`}
          className="border-b border-border-subtle animate-pulse"
        >
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-bg-surfaceSoft" />
              <div className="space-y-1.5">
                <div className="h-4 w-20 bg-bg-surfaceSoft rounded" />
                <div className="h-3 w-32 bg-bg-surfaceSoft rounded" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3 text-right">
            <div className="h-4 w-16 bg-bg-surfaceSoft rounded ml-auto" />
          </td>
          <td className="px-4 py-3 text-right">
            <div className="h-4 w-16 bg-bg-surfaceSoft rounded ml-auto" />
          </td>
          <td className="px-4 py-3 text-right">
            <div className="h-4 w-20 bg-bg-surfaceSoft rounded ml-auto" />
          </td>
          <td className="px-4 py-3 text-center">
            <div className="h-5 w-16 bg-bg-surfaceSoft rounded mx-auto" />
          </td>
          <td className="px-4 py-3 text-center">
            <div className="h-4 w-12 bg-bg-surfaceSoft rounded mx-auto" />
          </td>
          <td className="px-4 py-3 text-right">
            <div className="h-4 w-20 bg-bg-surfaceSoft rounded ml-auto" />
          </td>
          <td className="px-4 py-3 text-center">
            <div className="h-5 w-12 bg-bg-surfaceSoft rounded mx-auto" />
          </td>
          <td className="px-4 py-3 text-center">
            <div className="h-8 w-16 bg-bg-surfaceSoft rounded mx-auto" />
          </td>
        </tr>
      ))}
    </>
  )
}

/**
 * Market Card Skeleton (for mobile)
 */
export function MarketCardSkeleton({ count = 5 }: MarketRowSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`card-skeleton-${index}`}
          className="border border-border-subtle rounded-lg p-4 bg-bg-surface animate-pulse space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-bg-surfaceSoft" />
              <div className="space-y-1.5">
                <div className="h-4 w-24 bg-bg-surfaceSoft rounded" />
                <div className="h-3 w-32 bg-bg-surfaceSoft rounded" />
              </div>
            </div>
            <div className="h-5 w-16 bg-bg-surfaceSoft rounded" />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="h-4 w-20 bg-bg-surfaceSoft rounded" />
              <div className="h-3 w-16 bg-bg-surfaceSoft rounded" />
            </div>
            <div className="h-8 w-20 bg-bg-surfaceSoft rounded" />
          </div>
        </div>
      ))}
    </>
  )
}


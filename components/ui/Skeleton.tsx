// Skeleton Loader Component
// Reusable skeleton loaders for various UI elements
// Provides better UX than spinners during data loading

'use client'

interface SkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
  rounded?: boolean | 'full'
  animate?: boolean
}

/**
 * Skeleton Component
 * 
 * Generic skeleton loader for any UI element
 * Provides smooth loading animation
 */
export function Skeleton({
  className = '',
  width,
  height,
  rounded = false,
  animate = true,
}: SkeletonProps) {
  const style: React.CSSProperties = {}
  if (width) style.width = typeof width === 'number' ? `${width}px` : width
  if (height) style.height = typeof height === 'number' ? `${height}px` : height

  const roundedClass =
    rounded === true
      ? 'rounded'
      : rounded === 'full'
      ? 'rounded-full'
      : ''

  return (
    <div
      className={`bg-bg-surfaceSoft ${roundedClass} ${animate ? 'animate-pulse' : ''} ${className}`}
      style={style}
      aria-busy="true"
      aria-label="Loading"
    />
  )
}

/**
 * Text Skeleton
 * For loading text content
 */
export function TextSkeleton({
  lines = 1,
  className = '',
}: {
  lines?: number
  className?: string
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height={16}
          rounded
          className={i === lines - 1 ? 'w-3/4' : 'w-full'}
        />
      ))}
    </div>
  )
}

/**
 * Card Skeleton
 * For loading card components
 */
export function CardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-lg border border-border-subtle bg-bg-surface p-4 ${className}`}>
      <div className="mb-3 flex items-center gap-3">
        <Skeleton width={40} height={40} rounded="full" />
        <div className="flex-1 space-y-2">
          <Skeleton height={16} rounded />
          <Skeleton height={12} rounded className="w-2/3" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton height={14} rounded />
        <Skeleton height={14} rounded className="w-4/5" />
      </div>
    </div>
  )
}

/**
 * Table Row Skeleton
 * For loading table rows
 */
export function TableRowSkeleton({
  columns = 5,
  className = '',
}: {
  columns?: number
  className?: string
}) {
  return (
    <tr className={className}>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton height={16} rounded />
        </td>
      ))}
    </tr>
  )
}


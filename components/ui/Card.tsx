// Binance-style Card component

import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'surfaceSoft' | 'elevated'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
}

export function Card({
  variant = 'surface',
  padding = 'md',
  hover = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const baseClasses = 'rounded-lg border border-border-subtle transition-all duration-150'

  const variantClasses = {
    surface: 'bg-bg-surface',
    surfaceSoft: 'bg-bg-surfaceSoft',
    elevated: 'bg-bg-surface border-border-subtle shadow-lg',
  }

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  }

  const hoverClasses = hover
    ? 'hover:bg-bg-surfaceSoft/50 hover:border-border-subtle cursor-pointer'
    : ''

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${paddingClasses[padding]}
    ${hoverClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}


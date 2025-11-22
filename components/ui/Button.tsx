// Professional Button Component
// Standardized button with consistent spacing, focus states, and accessibility

import React from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  fullWidth?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = `
    inline-flex items-center justify-center
    font-semibold
    transition-all duration-150
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-main
    disabled:opacity-50 disabled:cursor-not-allowed
    ${fullWidth ? 'w-full' : ''}
  `.trim().replace(/\s+/g, ' ')

  const variantClasses = {
    primary: 'bg-accent-primary text-white hover:bg-accent-hover border border-accent-primary shadow-glow hover:shadow-glow-lg focus:ring-accent-primary',
    secondary: 'bg-bg-surfaceSoft text-text-primary hover:bg-bg-surface border border-border-subtle hover:border-border-medium focus:ring-accent-primary',
    accent: 'bg-accent-primary text-white hover:bg-accent-hover border border-accent-primary shadow-glow focus:ring-accent-primary',
    danger: 'bg-danger text-white hover:bg-danger-dark border border-danger focus:ring-danger',
    ghost: 'bg-transparent text-text-muted hover:bg-bg-surfaceSoft hover:text-text-primary border border-transparent focus:ring-accent-primary',
    outline: 'bg-transparent text-text-primary hover:bg-bg-surfaceSoft border-2 border-border-subtle hover:border-accent-primary/50 hover:text-accent-primary focus:ring-accent-primary',
  }

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded min-h-[32px]',
    md: 'px-4 py-2 text-sm rounded min-h-[40px]',
    lg: 'px-6 py-3 text-base rounded-lg font-semibold min-h-[48px]',
  }

  const widthClass = fullWidth ? 'w-full' : ''

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${widthClass}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <button
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}


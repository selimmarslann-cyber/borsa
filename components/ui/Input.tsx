// Professional Input Component
// Standardized input with error states, focus rings, and accessibility

import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
  errorMessage?: string
  label?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  variant?: 'default' | 'compact'
}

export function Input({
  error = false,
  errorMessage,
  label,
  helperText,
  leftIcon,
  rightIcon,
  variant = 'default',
  className = '',
  disabled,
  id,
  ...props
}: InputProps) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
  const hasError = error || !!errorMessage

  const baseClasses = `
    w-full
    rounded
    border
    bg-bg-surfaceSoft
    text-text-primary
    placeholder:text-text-muted/60
    transition-all duration-150
    focus:outline-none
    focus:ring-2
    focus:ring-offset-2
    focus:ring-offset-bg-main
    disabled:opacity-50
    disabled:cursor-not-allowed
    disabled:bg-bg-surfaceSoft/50
  `.trim().replace(/\s+/g, ' ')

  const variantClasses = {
    default: 'px-4 py-2.5 text-sm font-medium',
    compact: 'px-3 py-2 text-xs font-medium',
  }

  const stateClasses = hasError
    ? 'border-danger focus:ring-danger'
    : 'border-border-subtle focus:border-accent-primary focus:ring-accent-primary'

  const inputClasses = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${stateClasses}
    ${leftIcon ? 'pl-10' : ''}
    ${rightIcon ? 'pr-10' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold text-text-muted"
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            {leftIcon}
          </div>
        )}
        
        <input
          id={inputId}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={
            errorMessage ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />
        
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
            {rightIcon}
          </div>
        )}
      </div>
      
      {errorMessage && (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-xs font-medium text-danger"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      
      {helperText && !errorMessage && (
        <p
          id={`${inputId}-helper`}
          className="mt-1.5 text-xs font-medium text-text-muted"
        >
          {helperText}
        </p>
      )}
    </div>
  )
}

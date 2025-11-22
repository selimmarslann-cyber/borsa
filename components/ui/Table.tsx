// Professional Table Component
// Standardized table with consistent spacing, alignment, and accessibility

import React from 'react'

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  variant?: 'default' | 'compact'
}

export function Table({
  variant = 'default',
  className = '',
  children,
  ...props
}: TableProps) {
  const variantClasses = {
    default: 'text-sm',
    compact: 'text-xs',
  }

  const classes = `
    w-full border-collapse
    ${variantClasses[variant]}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  return (
    <table className={classes} {...props}>
      {children}
    </table>
  )
}

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export function TableHeader({ className = '', children, ...props }: TableHeaderProps) {
  return (
    <thead 
      className={`
        bg-bg-surfaceSoft/95 backdrop-blur-sm
        border-b border-border-subtle
        sticky top-0 z-10
        ${className}
      `.trim().replace(/\s+/g, ' ')} 
      {...props}
    >
      {children}
    </thead>
  )
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export function TableBody({ className = '', children, ...props }: TableBodyProps) {
  return (
    <tbody className={`divide-y divide-border-subtle ${className}`} {...props}>
      {children}
    </tbody>
  )
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  hover?: boolean
}

export function TableRow({
  hover = true,
  className = '',
  children,
  ...props
}: TableRowProps) {
  const hoverClasses = hover
    ? 'hover:bg-bg-surfaceSoft/30 transition-colors duration-150 cursor-pointer'
    : ''

  return (
    <tr className={`${hoverClasses} ${className}`} {...props}>
      {children}
    </tr>
  )
}

interface TableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right' | 'center'
}

export function TableHeaderCell({ 
  align = 'left', 
  className = '', 
  children, 
  ...props 
}: TableHeaderCellProps) {
  const alignClasses = {
    left: 'text-left',
    right: 'text-right',
    center: 'text-center',
  }

  return (
    <th
      className={`
        px-4 py-3
        text-xs font-bold uppercase tracking-wider
        text-text-muted
        bg-bg-surfaceSoft/50
        sticky top-0 z-10
        ${alignClasses[align]}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {children}
    </th>
  )
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'right' | 'center'
}

export function TableCell({ 
  align = 'left', 
  className = '', 
  children, 
  ...props 
}: TableCellProps) {
  const alignClasses = {
    left: 'text-left',
    right: 'text-right',
    center: 'text-center',
  }

  return (
    <td
      className={`px-4 py-3 text-sm font-medium text-text-primary ${alignClasses[align]} ${className}`.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {children}
    </td>
  )
}

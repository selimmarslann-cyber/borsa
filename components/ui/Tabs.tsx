// Binance-style Tabs component - professional tab bar

import React, { createContext, useContext } from 'react'

interface TabsContextType {
  activeTab: string
  onChange: (tab: string) => void
}

const TabsContext = createContext<TabsContextType | undefined>(undefined)

interface TabsProps {
  activeTab: string
  onChange: (tab: string) => void
  children: React.ReactNode
  className?: string
}

export function Tabs({ activeTab, onChange, children, className = '' }: TabsProps) {
  return (
    <TabsContext.Provider value={{ activeTab, onChange }}>
      <div className={`flex border-b border-border-subtle ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  label: string
}

export function Tab({ value, label, className = '', ...props }: TabProps) {
  const context = useContext(TabsContext)
  if (!context) {
    throw new Error('Tab must be used within Tabs')
  }

  const { activeTab, onChange } = context
  const isActive = activeTab === value

  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`
        relative flex-1 px-3 py-2.5 text-xs font-medium
        transition-all duration-200
        ${isActive ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {/* Active tab indicator - Binance style bottom border */}
      {isActive && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary" />
      )}
      {/* Hover background - very subtle */}
      {!isActive && (
        <div className="absolute inset-0 bg-bg-surfaceSoft opacity-0 hover:opacity-100 transition-opacity duration-200" />
      )}
      <span className="relative z-10">{label}</span>
    </button>
  )
}


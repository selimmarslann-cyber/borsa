'use client'

// Premium Wallet Button Component
// Shows connected wallet with dropdown menu (disconnect option)
// If not connected, shows Connect Wallet button

import { useState, useRef, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { Button } from '@/components/ui/Button'

const CHAIN_LOGOS: Record<string, string> = {
  Ethereum: '⟠',
  BSC: '💛',
  Polygon: '🟣',
  Arbitrum: '🔵',
  Optimism: '🔴',
  Base: '🔷',
  'zkSync Era': '⚡',
}

export function WalletButton() {
  const { address, chainName, isConnected, disconnect } = useWallet()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen])

  // If not connected, don't render wallet button (will show "Wallet" link in menu instead)
  if (!isConnected || !address) {
    return null
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const chainLogo = chainName ? CHAIN_LOGOS[chainName] || '●' : '●'

  const handleDisconnect = () => {
    disconnect()
    setIsDropdownOpen(false)
  }

  return (
    <div className="relative px-4 py-2.5" ref={dropdownRef}>
      {/* Wallet Button - Menu Style */}
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="relative flex items-center gap-2 text-sm font-semibold transition-all duration-200 group text-text-muted hover:text-text-primary"
      >
        {/* Wallet Text */}
        <span className="text-text-primary">Wallet</span>
        
        {/* Address Badge */}
        <span className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-surfaceSoft/50 px-2 py-0.5 text-xs">
          <span className="text-xs">{chainLogo}</span>
          <span className="font-mono text-text-secondary">{formatAddress(address)}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent-primary animate-pulse"></span>
        </span>

        {/* Dropdown Arrow */}
        <svg
          className={`h-3.5 w-3.5 text-text-muted transition-transform duration-200 ${
            isDropdownOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-border-subtle bg-bg-surface shadow-elevated animate-in fade-in slide-in-from-top-2 duration-200 z-50">
          {/* Wallet Info */}
          <div className="border-b border-border-subtle p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-base">{chainLogo}</span>
              <span className="text-sm font-semibold text-text-primary">{chainName || 'Unknown'}</span>
            </div>
            <div className="font-mono text-xs text-text-muted break-all">{address}</div>
          </div>

          {/* Disconnect Button */}
          <div className="p-2">
            <button
              onClick={handleDisconnect}
              className="w-full rounded-lg border border-danger/30 bg-danger-soft/10 px-4 py-2.5 text-sm font-semibold text-danger transition-all duration-200 hover:bg-danger-soft/20 hover:border-danger/50"
            >
              Disconnect Wallet
            </button>
          </div>
        </div>
      )}
    </div>
  )
}


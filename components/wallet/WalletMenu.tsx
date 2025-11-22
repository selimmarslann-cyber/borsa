// Wallet Menu Component
// Dropdown menu for wallet actions (Binance/OKX style)

'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useWallet } from '@/hooks/useWallet'
import { useRouter } from 'next/navigation'

export function WalletMenu() {
  const { address, isConnected, disconnect } = useWallet()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  if (!isConnected || !address) {
    return null
  }

  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-border-medium bg-bg-surface px-3 py-2 text-sm font-semibold text-text-primary hover:bg-bg-surfaceSoft transition-all duration-200"
      >
        <div className="h-2 w-2 rounded-full bg-success animate-pulse"></div>
        <span>{shortAddress}</span>
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-lg border border-border-medium bg-bg-surface shadow-elevated z-50 overflow-hidden">
          {/* Wallet Info */}
          <div className="border-b border-border-medium p-4 bg-bg-surfaceSoft/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-text-muted uppercase">Wallet</span>
              <div className="h-2 w-2 rounded-full bg-success"></div>
            </div>
            <div className="font-mono text-sm font-bold text-text-primary">{shortAddress}</div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(address)
                setIsOpen(false)
              }}
              className="mt-2 text-xs text-accent-primary hover:text-accent-hover"
            >
              Copy Address
            </button>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/wallet"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-text-primary hover:bg-bg-surfaceSoft transition-colors"
            >
              <svg className="h-5 w-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span>Portfolio</span>
            </Link>
            <Link
              href="/wallet/pnl"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-text-primary hover:bg-bg-surfaceSoft transition-colors"
            >
              <svg className="h-5 w-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>P&L</span>
            </Link>
            <Link
              href="/wallet/referrals"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-text-primary hover:bg-bg-surfaceSoft transition-colors"
            >
              <svg className="h-5 w-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span>Referrals</span>
            </Link>
            <Link
              href="/wallet/orders"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-text-primary hover:bg-bg-surfaceSoft transition-colors"
            >
              <svg className="h-5 w-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>Orders</span>
            </Link>
          </div>

          {/* Disconnect */}
          <div className="border-t border-border-medium p-2">
            <button
              onClick={() => {
                disconnect()
                setIsOpen(false)
              }}
              className="w-full rounded-md border border-danger/20 bg-danger-soft/10 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger-soft/20 transition-colors"
            >
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  )
}


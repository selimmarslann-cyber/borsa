'use client'

// Global Navigation Header
// Binance-style navigation with Spot, Futures, Bridge links

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WalletConnect, type WalletAccount } from './WalletConnect'

export function Header({ walletAccount, onWalletConnect, onWalletDisconnect }: {
  walletAccount?: WalletAccount | null
  onWalletConnect?: (account: WalletAccount) => void
  onWalletDisconnect?: () => void
}) {
  const pathname = usePathname()

  const navItems = [
    { href: '/trade', label: 'Spot' },
    { href: '/futures', label: 'Futures' },
    { href: '/bridge', label: 'Bridge' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-bg-surface">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-bold text-text-primary">
              AntiCEX
            </Link>

            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-accent-primary border-b-2 border-accent-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Wallet Connect */}
          <div className="flex items-center gap-4">
            {walletAccount ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded border border-border-subtle bg-bg-surfaceSoft px-3 py-1.5">
                  <div className="h-2 w-2 rounded-full bg-accent-primary"></div>
                  <span className="text-sm font-medium text-text-primary">
                    {walletAccount.address.slice(0, 6)}...{walletAccount.address.slice(-4)}
                  </span>
                  <span className="text-xs text-text-muted">({walletAccount.chainName})</span>
                </div>
                <button
                  onClick={onWalletDisconnect}
                  className="rounded border border-border-subtle bg-bg-surface px-3 py-1.5 text-sm text-text-muted hover:bg-bg-surfaceSoft hover:text-text-primary transition-colors"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={() => onWalletConnect?.({ address: '', chainId: 0, chainName: '' })}
                className="rounded bg-accent-primary px-4 py-2 text-sm font-medium text-white hover:bg-accent-primary/90 transition-colors"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}


'use client'

// Global Header Component
// Navigation header used across all pages

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { WalletButton } from './wallet/WalletButton'
import { WalletMenu } from './wallet/WalletMenu'
import { ConnectModal } from './wallet/ConnectModal'
import { NonexLogo } from './NonexLogo'
import { Button } from './ui/Button'
import { MobileMenu } from './ui/MobileMenu'

export function GlobalHeader() {
  const pathname = usePathname()
  const { isConnected } = useWallet()
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)

  const navItems = [
    { href: '/trade', label: 'Spot' },
    { href: '/futures', label: 'Futures' },
    { href: '/bridge', label: 'Bridge' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border-medium bg-bg-surface/80 backdrop-blur-md shadow-elevated">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-4 lg:gap-8">
            <Link href="/" className="group">
              <NonexLogo variant="full" size="md" />
            </Link>
            <div className="hidden lg:flex items-center gap-2 rounded-full border border-accent-primary/20 bg-accent-soft/5 backdrop-blur-sm px-3 py-1.5 hover:border-accent-primary/40 transition-all duration-200">
              <div className="h-1.5 w-1.5 rounded-full bg-accent-primary animate-pulse"></div>
              <span className="text-xs font-medium text-accent-primary">Non-Custodial · No KYC · No Deposits</span>
            </div>

            {/* Mobile Menu */}
            <MobileMenu
              navItems={[
                { href: '/markets', label: 'Markets' },
                { href: '/high-voltage', label: 'High Voltage' },
                ...navItems,
                { href: '/referrals', label: 'Referrals' },
                { href: '/listing', label: 'List Token' },
                { href: '/wallet', label: 'Wallet' },
              ]}
            />

            <nav className="hidden lg:flex items-center gap-1">
              <Link
                href="/markets"
                className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                  pathname === '/markets' || pathname?.startsWith('/markets')
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label="Navigate to Markets page"
              >
                Markets
                {(pathname === '/markets' || pathname?.startsWith('/markets')) && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
              <Link
                href="/high-voltage"
                className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                  pathname === '/high-voltage' || pathname?.startsWith('/high-voltage')
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label="Navigate to High Voltage page"
              >
                High Voltage
                {(pathname === '/high-voltage' || pathname?.startsWith('/high-voltage')) && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                      isActive
                        ? 'text-accent-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                    aria-label={`Navigate to ${item.label} page`}
                  >
                    {item.label}
                    {isActive && (
                      <>
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                      </>
                    )}
                  </Link>
                )
              })}
              <Link
                href="/referrals"
                className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                  pathname === '/referrals'
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label="Navigate to Referrals page"
              >
                Referrals
                {pathname === '/referrals' && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
              <Link
                href="/listing"
                className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                  pathname === '/listing'
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label="Navigate to List Token page"
              >
                List Token
                {pathname === '/listing' && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
              
              {/* Wallet Link in Menu */}
              <Link
                href="/wallet"
                className={`px-4 py-2 text-sm font-semibold transition-all duration-200 relative group focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 rounded ${
                  pathname === '/wallet' || pathname?.startsWith('/wallet')
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                }`}
                aria-label="Navigate to Wallet page"
              >
                Wallet
                {(pathname === '/wallet' || pathname?.startsWith('/wallet')) && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </Link>
            </nav>
          </div>

          {/* Right side - Wallet Menu & Connect Button */}
          <div className="flex items-center gap-3">
            {isConnected ? (
              <WalletMenu />
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsConnectModalOpen(true)}
                aria-label="Connect wallet"
              >
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      <ConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={() => setIsConnectModalOpen(false)}
      />
    </header>
  )
}


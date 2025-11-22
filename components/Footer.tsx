'use client'

// Footer Component
// Simple footer with links

import Link from 'next/link'
import { NonexLogo } from './NonexLogo'

export function Footer() {
  return (
    <footer className="border-t border-border-medium bg-bg-surface/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="mb-4">
              <NonexLogo variant="full" size="sm" />
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              Professional non-custodial trading platform for the decentralized future.
            </p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/markets" className="text-text-muted hover:text-accent-primary transition-colors">
                  Markets
                </Link>
              </li>
              <li>
                <Link href="/swap" className="text-text-muted hover:text-accent-primary transition-colors">
                  Swap
                </Link>
              </li>
              <li>
                <Link href="/bridge" className="text-text-muted hover:text-accent-primary transition-colors">
                  Bridge
                </Link>
              </li>
              <li>
                <Link href="/futures" className="text-text-muted hover:text-accent-primary transition-colors">
                  Futures
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/listing" className="text-text-muted hover:text-accent-primary transition-colors">
                  List Token
                </Link>
              </li>
              <li>
                <a href="#" className="text-text-muted hover:text-accent-primary transition-colors">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="text-text-muted hover:text-accent-primary transition-colors">
                  API Reference
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-text-muted hover:text-accent-primary transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-text-muted hover:text-accent-primary transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border-subtle flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-sm text-text-muted">
            © 2024 Nonex. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm">
            <span className="text-text-muted">Non-Custodial · No KYC · No Deposits</span>
          </div>
        </div>
      </div>
    </footer>
  )
}


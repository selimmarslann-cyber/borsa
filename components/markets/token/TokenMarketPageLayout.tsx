'use client'

// Token Market Page Layout Component
// Main layout wrapper for token detail page

import Link from 'next/link'
import { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'

interface TokenMarketPageLayoutProps {
  children: ReactNode
}

export function TokenMarketPageLayout({ children }: TokenMarketPageLayoutProps) {
  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 py-8">
        {/* Back to Markets */}
        <Link href="/markets">
          <Button variant="ghost" size="sm" className="mb-6">
            <svg
              className="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Markets
          </Button>
        </Link>

        {/* Content */}
        {children}
      </div>
    </div>
  )
}


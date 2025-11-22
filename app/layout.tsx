import type { Metadata } from 'next'
import './globals.css'
import { GlobalHeader } from '@/components/GlobalHeader'
import { Footer } from '@/components/Footer'
import { ReferralTracker } from '@/components/ReferralTracker'
import { QueryProvider } from '@/components/providers/QueryProvider'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export const metadata: Metadata = {
  title: 'Nonex - Professional Non-Custodial Exchange',
  description: 'Binance-level trading interface for non-custodial exchange. Trade across multiple chains with advanced orders.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <ErrorBoundary>
          <QueryProvider>
            <ReferralTracker />
            <GlobalHeader />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </QueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}


// Landing Page
// Premium Non-Custodial Multi-Chain Trading Interface

import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { NonexLogo } from '@/components/NonexLogo'
import { StatsSection } from '@/components/landing/StatsSection'
import { ChainBadges } from '@/components/landing/ChainBadges'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-main text-text-primary overflow-hidden">
      {/* Hero Section */}
      <section className="relative container mx-auto px-4 py-16 md:py-24 overflow-hidden">
        {/* Enhanced animated background gradient */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent-primary/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1F2937_1px,transparent_1px),linear-gradient(to_bottom,#1F2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
        </div>

        <div className="mx-auto max-w-6xl text-center relative">
          {/* Premium badge with enhanced design */}
          <div className="inline-flex items-center gap-2.5 mb-8 px-5 py-2.5 rounded-full border border-accent-primary/30 bg-gradient-to-r from-accent-primary/10 via-accent-primary/5 to-transparent backdrop-blur-md shadow-glow">
            <div className="relative">
              <div className="h-2 w-2 rounded-full bg-accent-primary animate-pulse"></div>
              <div className="absolute inset-0 h-2 w-2 rounded-full bg-accent-primary opacity-75 animate-ping"></div>
            </div>
            <span className="text-xs font-bold text-accent-primary uppercase tracking-widest">Professional Trading Platform</span>
          </div>

          {/* Premium Logo Display */}
          <div className="mb-8 flex justify-center">
            <NonexLogo variant="full" size="xl" className="animate-fade-in" />
          </div>

          <h1 className="mb-6 text-5xl md:text-7xl lg:text-8xl font-extrabold leading-tight">
            <span className="text-gradient bg-clip-text text-transparent bg-gradient-to-r from-accent-primary via-accent-primary to-accent-hover">
              Non-Custodial
            </span>
            <br />
            <span className="text-text-primary">Multi-Chain Trading</span>
          </h1>
          
          <p className="mb-12 text-lg md:text-xl lg:text-2xl text-text-muted max-w-3xl mx-auto leading-relaxed">
            Trade, swap, bridge and manage risk across{' '}
            <span className="text-text-secondary font-semibold">7+ blockchains</span> – 
            <span className="text-accent-primary font-medium"> your funds stay in your wallet.</span>
          </p>

          {/* Chain Badges */}
          <div className="mb-12">
            <ChainBadges />
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/markets" className="group">
              <Button variant="primary" size="lg" className="group relative overflow-hidden px-8 py-4 text-base font-bold shadow-glow hover:shadow-glow-lg transition-all duration-300">
                <span className="relative z-10 flex items-center gap-2">
                  Launch App
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                {/* Animated gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-accent-primary via-accent-hover to-accent-primary bg-[length:200%_100%] opacity-0 group-hover:opacity-100 group-hover:animate-[shimmer_2s_infinite] transition-opacity duration-300"></div>
              </Button>
            </Link>
            <Link href="/markets">
              <Button variant="outline" size="lg" className="px-8 py-4 text-base font-semibold border-2 hover:border-accent-primary/50 transition-all duration-300">
                Explore Markets
              </Button>
            </Link>
          </div>

          {/* Stats Section */}
          <div className="mb-16">
            <StatsSection />
          </div>
        </div>
      </section>

      {/* Features Section - Premium Glassmorphism */}
      <section className="container mx-auto px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-4">
            Why Choose <span className="text-gradient">NONEX</span>?
          </h2>
          <p className="text-lg text-text-muted max-w-2xl mx-auto">
            Professional-grade trading tools with complete control over your assets
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Feature Card 1 - Non-Custodial */}
          <Card variant="surface" className="p-8 hover-lift group relative overflow-hidden border-2 border-border-subtle hover:border-accent-primary/40 transition-all duration-500">
            {/* Enhanced gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/0 via-accent-primary/0 to-accent-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            {/* Glassmorphism effect */}
            <div className="absolute inset-0 bg-bg-surface/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-soft/30 to-accent-soft/10 border-2 border-accent-primary/30 group-hover:border-accent-primary/60 group-hover:bg-accent-soft/40 group-hover:scale-110 transition-all duration-500 shadow-glow">
                <svg className="w-10 h-10 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-text-primary group-hover:text-accent-primary transition-colors duration-300">
                Non-Custodial
              </h3>
              <p className="text-base text-text-muted leading-relaxed">
                Your funds stay in your wallet. We never hold or control your assets. Complete ownership, zero custody risk.
              </p>
            </div>
            
            {/* Decorative corner accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </Card>

          {/* Feature Card 2 - Multi-Chain */}
          <Card variant="surface" className="p-8 hover-lift group relative overflow-hidden border-2 border-border-subtle hover:border-accent-primary/40 transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/0 via-accent-primary/0 to-accent-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute inset-0 bg-bg-surface/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-soft/30 to-accent-soft/10 border-2 border-accent-primary/30 group-hover:border-accent-primary/60 group-hover:bg-accent-soft/40 group-hover:scale-110 transition-all duration-500 shadow-glow">
                <svg className="w-10 h-10 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-text-primary group-hover:text-accent-primary transition-colors duration-300">
                Multi-Chain
              </h3>
              <p className="text-base text-text-muted leading-relaxed">
                Trade across Ethereum, BSC, Arbitrum, zkSync, Base, Optimism and more. One interface, infinite possibilities.
              </p>
            </div>
            
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </Card>

          {/* Feature Card 3 - Advanced Orders */}
          <Card variant="surface" className="p-8 hover-lift group relative overflow-hidden border-2 border-border-subtle hover:border-accent-primary/40 transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/0 via-accent-primary/0 to-accent-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute inset-0 bg-bg-surface/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-soft/30 to-accent-soft/10 border-2 border-accent-primary/30 group-hover:border-accent-primary/60 group-hover:bg-accent-soft/40 group-hover:scale-110 transition-all duration-500 shadow-glow">
                <svg className="w-10 h-10 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-text-primary group-hover:text-accent-primary transition-colors duration-300">
                Advanced Orders
              </h3>
              <p className="text-base text-text-muted leading-relaxed">
                Limit, stop-loss, take-profit orders via on-chain protocols. Professional trading tools at your fingertips.
              </p>
            </div>
            
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </Card>
        </div>
      </section>

      {/* Status Badge & Final CTA */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-accent-primary/40 bg-gradient-to-r from-accent-primary/20 via-accent-primary/10 to-transparent backdrop-blur-md px-6 py-3 hover:border-accent-primary/60 hover:shadow-glow transition-all duration-300">
            <div className="relative">
              <span className="h-2.5 w-2.5 rounded-full bg-accent-primary animate-pulse"></span>
              <span className="absolute inset-0 h-2.5 w-2.5 rounded-full bg-accent-primary opacity-75 animate-ping"></span>
            </div>
            <span className="text-sm font-bold text-accent-primary uppercase tracking-widest">Beta Live · Production Ready</span>
          </div>
        </div>

        {/* Final CTA */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-4">
            Ready to Start Trading?
          </h2>
          <p className="text-lg text-text-muted mb-8">
            Join thousands of traders using NONEX for secure, non-custodial trading across multiple chains.
          </p>
          <Link href="/markets">
            <Button variant="primary" size="lg" className="px-10 py-5 text-lg font-bold shadow-glow-lg hover:shadow-glow-xl transition-all duration-300">
              Get Started Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

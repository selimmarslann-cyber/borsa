// Wallet Dashboard Page
// Binance-style wallet interface with Portfolio, PnL, Referrals

'use client'

import { useState } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { ConnectModal } from '@/components/wallet/ConnectModal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export default function WalletPage() {
  const { isConnected, address } = useWallet()
  const [activeTab, setActiveTab] = useState<'portfolio' | 'pnl' | 'affiliate' | 'campaigns' | 'vip' | 'orders'>('portfolio')
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Card variant="surface" className="p-8 max-w-md text-center">
          <div className="mb-6">
            <svg className="mx-auto h-16 w-16 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-4">Connect Your Wallet</h2>
          <p className="text-text-muted mb-6">Connect your wallet to view your portfolio, P&L, and referrals</p>
          <Button variant="primary" onClick={() => setIsConnectModalOpen(true)}>
            Connect Wallet
          </Button>
        </Card>
        <ConnectModal
          isOpen={isConnectModalOpen}
          onClose={() => setIsConnectModalOpen(false)}
          onConnected={() => setIsConnectModalOpen(false)}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main">
      <div className="container mx-auto px-4 py-6 md:py-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl font-extrabold text-text-primary mb-2">Wallet</h1>
          <div className="flex items-center gap-2 text-sm text-text-muted">
            <span className="font-mono">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
            <button
              onClick={() => navigator.clipboard.writeText(address || '')}
              className="text-accent-primary hover:text-accent-hover focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-1 rounded px-1 py-0.5"
              aria-label="Copy wallet address"
            >
              Copy
            </button>
          </div>
        </div>

        {/* Tabs - Binance Style */}
        <div className="flex flex-wrap gap-2 border-b border-border-medium mb-6 overflow-x-auto">
          {[
            { id: 'portfolio', label: 'Portfolio' },
            { id: 'pnl', label: 'PnL & Stats' },
            { id: 'affiliate', label: 'Affiliate' },
            { id: 'campaigns', label: 'Campaigns' },
            { id: 'vip', label: 'VIP & Influencer' },
            { id: 'orders', label: 'Orders' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-sm font-bold transition-all duration-200 relative min-h-[44px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
                activeTab === tab.id
                  ? 'text-accent-primary'
                  : 'text-text-muted hover:text-text-primary'
              }`}
              aria-label={`${tab.label} tab`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <>
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary"></span>
                </>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'portfolio' && <PortfolioTab address={address} />}
          {activeTab === 'pnl' && <PnLStatsTab address={address} />}
          {activeTab === 'affiliate' && <AffiliateTab address={address} />}
          {activeTab === 'campaigns' && <CampaignsTab address={address} />}
          {activeTab === 'vip' && <VIPTab address={address} />}
          {activeTab === 'orders' && <OrdersTab address={address} />}
        </div>
      </div>
    </div>
  )
}

// Portfolio Tab Component
function PortfolioTab({ address }: { address: string | undefined }) {
  // Mock data - in production, fetch from API
  const totalValue = 125000.50
  const assets = [
    { symbol: 'ETH', balance: 12.5, value: 45000, change24h: 2.5 },
    { symbol: 'USDT', balance: 50000, value: 50000, change24h: 0 },
    { symbol: 'BTC', balance: 0.5, value: 30000, change24h: -1.2 },
  ]

  return (
    <div className="space-y-6">
      {/* Total Value Card */}
      <Card variant="surface" className="p-6">
        <div className="mb-4">
          <div className="text-sm font-semibold text-text-muted mb-1">Total Portfolio Value</div>
          <div className="text-4xl font-extrabold text-text-primary">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div className="flex gap-6 text-sm">
          <div>
            <div className="text-text-muted">24h Change</div>
            <div className="text-success font-bold">+$1,250.50 (+1.0%)</div>
          </div>
        </div>
      </Card>

      {/* Assets List */}
      <Card variant="surface" className="overflow-hidden">
        <div className="p-4 border-b border-border-medium">
          <h3 className="text-lg font-bold text-text-primary">Assets</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Asset</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Balance</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Value (USD)</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">24h Change</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.symbol} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                  <td className="px-4 py-3">
                    <div className="font-bold text-text-primary">{asset.symbol}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-text-primary">{asset.balance.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold text-text-primary">${asset.value.toLocaleString()}</td>
                  <td className={`px-4 py-4 text-right font-bold ${asset.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                    {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

// PnL & Stats Tab Component
function PnLStatsTab({ address }: { address: string | undefined }) {
  // Mock data
  const totalPnL30d = 15250.75
  const winRate = 68.5
  const topProfitableTokens = [
    { symbol: 'PEPE2/USDT', pnl: 5200, trades: 15 },
    { symbol: 'MOON/USDT', pnl: 3800, trades: 12 },
    { symbol: 'DEGEN/USDT', pnl: 2100, trades: 8 },
  ]
  
  // Mock daily PnL data for last 30 days
  const dailyPnL = Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pnl: Math.random() * 2000 - 500,
  }))

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Total PnL 30d</div>
          <div className={`text-3xl font-extrabold ${totalPnL30d >= 0 ? 'text-success' : 'text-danger'}`}>
            ${totalPnL30d.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Win Rate</div>
          <div className="text-3xl font-extrabold text-text-primary">{winRate.toFixed(1)}%</div>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Top Profitable Token</div>
          <div className="text-xl font-bold text-text-primary">{topProfitableTokens[0]?.symbol}</div>
          <div className="text-lg font-bold text-success">+${topProfitableTokens[0]?.pnl.toLocaleString()}</div>
        </Card>
      </div>

      {/* PnL Chart Placeholder */}
      <Card variant="surface" className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">Daily PnL (Last 30 Days)</h3>
        <div className="h-64 flex items-end justify-between gap-1">
          {dailyPnL.map((day, i) => {
            const height = Math.max(5, (day.pnl + 1000) / 20)
            return (
              <div
                key={i}
                className="flex-1 flex flex-col items-center justify-end"
                title={`${day.date}: $${day.pnl.toFixed(2)}`}
              >
                <div
                  className={`w-full rounded-t ${day.pnl >= 0 ? 'bg-success' : 'bg-danger'}`}
                  style={{ height: `${height}%`, minHeight: '4px' }}
                />
                {i % 5 === 0 && (
                  <div className="text-xs text-text-muted mt-1 transform -rotate-45 origin-top-left whitespace-nowrap">
                    {day.date}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      {/* Top 3 Profitable Tokens */}
      <Card variant="surface" className="overflow-hidden">
        <div className="p-4 border-b border-border-medium">
          <h3 className="text-lg font-bold text-text-primary">Top 3 Profitable Tokens</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Rank</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Token</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Total PnL</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Trades</th>
              </tr>
            </thead>
            <tbody>
              {topProfitableTokens.map((token, index) => (
                <tr key={token.symbol} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                  <td className="px-4 py-3">
                    <span className="font-bold text-text-primary">#{index + 1}</span>
                  </td>
                  <td className="px-4 py-3 font-bold text-text-primary">{token.symbol}</td>
                  <td className="px-4 py-3 text-right font-bold text-success">
                    +${token.pnl.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-text-primary">{token.trades}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

// Affiliate Tab Component
function AffiliateTab({ address }: { address: string | undefined }) {
  // Mock data
  const totalCommissions = 1250.50
  const availableToWithdraw = 850.25
  const totalReferrals = 42
  const referralCode = 'NONEX2024'
  const referralLink = `https://nonex.com/r/${referralCode}`
  const currentTier = 'Silver' // Bronze, Silver, Gold
  const currentTierData = {
    Bronze: { refs: 0, maxRefs: 10, commission: 20 },
    Silver: { refs: 15, maxRefs: 50, commission: 25 },
    Gold: { refs: 50, maxRefs: Infinity, commission: 30 },
  }[currentTier]
  
  const referrals = [
    { id: 1, address: '0x1234...5678', registeredAt: '2024-01-15', volume30d: 50000, commission: 250 },
    { id: 2, address: '0xabcd...efgh', registeredAt: '2024-01-14', volume30d: 30000, commission: 150 },
    { id: 3, address: '0x9876...5432', registeredAt: '2024-01-10', volume30d: 120000, commission: 600 },
  ]

  const tiers = [
    { name: 'Bronze', refs: '0-10', commission: '20%', current: currentTier === 'Bronze' },
    { name: 'Silver', refs: '10-50', commission: '25%', current: currentTier === 'Silver' },
    { name: 'Gold', refs: '50+', commission: '30%', current: currentTier === 'Gold' },
  ]

  return (
    <div className="space-y-6">
      {/* Referral Link Card */}
      <Card variant="surface" className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-text-primary mb-2">Your Referral Link</h3>
          <div className="flex items-center gap-2 mb-2">
            <code className="flex-1 px-4 py-2 bg-bg-surfaceSoft rounded border border-border-subtle text-sm font-mono text-text-primary break-all">
              {referralLink}
            </code>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigator.clipboard.writeText(referralLink)}
            >
              Copy Link
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-muted">Referral Code:</span>
            <code className="text-sm font-mono font-bold text-accent-primary">{referralCode}</code>
            <button
              onClick={() => navigator.clipboard.writeText(referralCode)}
              className="text-accent-primary hover:text-accent-hover text-sm"
            >
              Copy
            </button>
          </div>
        </div>
        <p className="text-sm text-text-muted">
          Earn a share of trading fees from users you refer. No random airdrops, just solid commission sharing.
        </p>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Total Commissions (Lifetime)</div>
          <div className="text-3xl font-extrabold text-success">
            ${totalCommissions.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Available to Withdraw</div>
          <div className="text-3xl font-extrabold text-text-primary">
            ${availableToWithdraw.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <Button variant="primary" size="sm" className="mt-3 w-full">
            Withdraw
          </Button>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Total Referrals</div>
          <div className="text-3xl font-extrabold text-text-primary">{totalReferrals}</div>
        </Card>
      </div>

      {/* Tier Progress */}
      <Card variant="surface" className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">Tier Progress</h3>
        <div className="space-y-4">
          {tiers.map((tier) => (
            <div key={tier.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-text-primary">{tier.name}</span>
                  {tier.current && (
                    <span className="px-2 py-0.5 text-xs font-semibold bg-accent-soft text-accent-primary rounded">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-sm text-text-muted">
                  {tier.refs} refs → {tier.commission} fee share
                </div>
              </div>
              {tier.current && (
                <div className="w-full bg-bg-surfaceSoft rounded-full h-2">
                  <div
                    className="bg-accent-primary h-2 rounded-full transition-all"
                    style={{ width: `${Math.min((currentTierData.refs / (currentTierData.maxRefs || 100)) * 100, 100)}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Referred Users Table */}
      <Card variant="surface" className="overflow-hidden">
        <div className="p-4 border-b border-border-medium">
          <h3 className="text-lg font-bold text-text-primary">Referred Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Referee</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Registered At</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">30d Volume</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Your Commission</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((ref) => (
                <tr key={ref.id} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                  <td className="px-4 py-4 font-mono text-text-primary">{ref.address}</td>
                  <td className="px-4 py-3 text-right text-text-muted">{ref.registeredAt}</td>
                  <td className="px-4 py-3 text-right font-mono text-text-primary">${ref.volume30d.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold text-success">${ref.commission.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

// Campaigns Tab Component
function CampaignsTab({ address }: { address: string | undefined }) {
  const campaigns = [
    {
      id: 1,
      title: 'High Voltage Explorer',
      description: 'Trade X different tokens from High Voltage to unlock fee discounts',
      condition: 'Make 5 trades via High Voltage this week',
      benefit: 'Fee -20% for 7 days',
      status: 'Active' as const,
    },
    {
      id: 2,
      title: 'Solana Surge Week',
      description: 'Reach Y volume on Solana pairs for reduced fees',
      condition: 'Reach $10K volume on Solana pairs',
      benefit: 'Reduced fees on Solana for 7 days',
      status: 'Active' as const,
    },
    {
      id: 3,
      title: 'Referral Volume Race',
      description: 'Top affiliates by referred volume get bonus fee share',
      condition: 'Top 10 affiliates by referred volume',
      benefit: 'Extra +5% referral share for this month',
      status: 'Upcoming' as const,
    },
    {
      id: 4,
      title: 'New User Welcome',
      description: 'First-time traders get special discounts',
      condition: 'Complete first trade',
      benefit: 'Fee -50% for first 3 trades',
      status: 'Ended' as const,
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-success-soft text-success'
      case 'Upcoming':
        return 'bg-accent-soft text-accent-primary'
      case 'Ended':
        return 'bg-bg-surfaceSoft text-text-muted'
      default:
        return 'bg-bg-surfaceSoft text-text-muted'
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} variant="surface" className="p-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-text-primary">{campaign.title}</h3>
              <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(campaign.status)}`}>
                {campaign.status}
              </span>
            </div>
            <p className="text-sm text-text-muted mb-4">{campaign.description}</p>
            <div className="space-y-2 mb-4">
              <div>
                <span className="text-xs font-semibold text-text-muted">Condition:</span>
                <p className="text-sm text-text-primary">{campaign.condition}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-text-muted">Benefit:</span>
                <p className="text-sm font-bold text-accent-primary">{campaign.benefit}</p>
              </div>
            </div>
            <Button
              variant={campaign.status === 'Active' ? 'primary' : 'outline'}
              size="md"
              className="w-full"
              disabled={campaign.status === 'Ended'}
            >
              {campaign.status === 'Active' ? 'Join' : campaign.status === 'Upcoming' ? 'View Details' : 'Ended'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}

// VIP & Influencer Tab Component
function VIPTab({ address }: { address: string | undefined }) {
  const vipLevel = 'Standard' // Standard, VIP, Influencer
  const negotiatedFeeShare = 0 // 0 means not negotiated yet
  const monthlyVolumeTarget = 500000

  return (
    <div className="space-y-6">
      <Card variant="surface" className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">VIP Affiliate Program</h3>
        <p className="text-sm text-text-muted mb-6">
          Targeted at big influencers / KOLs. Higher fee share (e.g., 35–40%), custom tracking links, 
          and access to special campaigns for your community.
        </p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Current VIP Level</div>
          <div className="text-2xl font-extrabold text-text-primary">{vipLevel}</div>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Negotiated Fee Share</div>
          <div className="text-2xl font-extrabold text-accent-primary">
            {negotiatedFeeShare > 0 ? `${negotiatedFeeShare}%` : 'Not set'}
          </div>
        </Card>
        <Card variant="surface" className="p-6">
          <div className="text-sm font-semibold text-text-muted mb-2">Monthly Volume Target</div>
          <div className="text-2xl font-extrabold text-text-primary">
            ${(monthlyVolumeTarget / 1000).toFixed(0)}K
          </div>
        </Card>
      </div>

      <Card variant="surface" className="p-6">
        <h3 className="text-lg font-bold text-text-primary mb-4">VIP Benefits</h3>
        <ul className="space-y-2 text-sm text-text-muted">
          <li className="flex items-start gap-2">
            <span className="text-accent-primary">•</span>
            <span>Higher fee share (35–40% vs standard 20–30%)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-primary">•</span>
            <span>Custom tracking links for your community</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-primary">•</span>
            <span>Access to exclusive campaigns</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent-primary">•</span>
            <span>Priority support and dedicated account manager</span>
          </li>
        </ul>
      </Card>

      <Card variant="surface" className="p-6 text-center">
        <h3 className="text-lg font-bold text-text-primary mb-2">Interested in VIP?</h3>
        <p className="text-sm text-text-muted mb-4">
          Contact the NONEX team to discuss a custom VIP affiliate deal tailored to your needs.
        </p>
        <Button variant="primary" size="lg">
          Contact NONEX Team for VIP Deal
        </Button>
      </Card>
    </div>
  )
}

// Orders Tab Component
function OrdersTab({ address }: { address: string | undefined }) {
  // Mock data
  const orders = [
    { id: 1, symbol: 'ETH/USDT', type: 'Limit', side: 'Buy', amount: 10, price: 3000, status: 'Filled', time: '2024-01-15 10:30' },
    { id: 2, symbol: 'BTC/USDT', type: 'Market', side: 'Sell', amount: 0.5, price: 60000, status: 'Open', time: '2024-01-15 09:15' },
  ]

  return (
    <Card variant="surface" className="overflow-hidden">
      <div className="p-4 border-b border-border-medium">
        <h3 className="text-lg font-bold text-text-primary">Order History</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-bg-surfaceSoft/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Symbol</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Type</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Side</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Amount</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Price</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Time</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50">
                <td className="px-4 py-4 font-bold text-text-primary">{order.symbol}</td>
                <td className="px-4 py-4 text-text-primary">{order.type}</td>
                <td className={`px-4 py-4 font-bold ${order.side === 'Buy' ? 'text-success' : 'text-danger'}`}>
                  {order.side}
                </td>
                <td className="px-4 py-4 text-right font-mono text-text-primary">{order.amount}</td>
                <td className="px-4 py-4 text-right font-mono text-text-primary">${order.price.toLocaleString()}</td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    order.status === 'Filled' ? 'bg-success-soft text-success' :
                    order.status === 'Open' ? 'bg-accent-soft text-accent-primary' :
                    'bg-danger-soft text-danger'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right text-text-muted">{order.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

// Markets Page - Binance-Level UX Upgrade
// Professional market list with search, favorites, filters, sorting, and mobile support
// 
// IMPORTANT: Markets list is fully driven by /api/markets/top-50; no static lists
// All token data comes from the cached API endpoint, ensuring dynamic, up-to-date markets

'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MarketRiskBadge } from '@/components/MarketRiskBadge'
import { Sparkline } from '@/components/markets/Sparkline'
import { MarketRowSkeleton, MarketCardSkeleton } from '@/components/markets/MarketRowSkeleton'
import { ErrorBanner } from '@/components/ErrorBanner'
import { useMarketsData } from '@/hooks/useMarketsData'
import { getFavorites, toggleFavorite, isFavorite } from '@/lib/utils/favorites'
import type { ChainId } from '@/types/chain'
import type { MarketRow } from '@/types/markets'

const CHAINS = [
  { id: 'all' as const, label: 'All Chains', chainId: null, icon: '🌐' },
  { id: 'ethereum' as const, label: 'Ethereum', chainId: 1, icon: '💎' },
  { id: 'bsc' as const, label: 'BSC', chainId: 56, icon: '🟡' },
  { id: 'arbitrum' as const, label: 'Arbitrum', chainId: 42161, icon: '🔷' },
  { id: 'solana' as const, label: 'Solana', chainId: 101, icon: '🟣' },
  { id: 'base' as const, label: 'Base', chainId: 8453, icon: '🔵' },
  { id: 'optimism' as const, label: 'Optimism', chainId: 10, icon: '🔴' },
  { id: 'polygon' as const, label: 'Polygon', chainId: 137, icon: '🟣' },
  { id: 'zksync-era' as const, label: 'zkSync', chainId: 324, icon: '⚡' },
]

type SortField = 'price' | 'change24h' | 'volume24h' | 'liquidityUsd'
type SortOrder = 'asc' | 'desc'
type MarketTab = 'top50' | 'gainers' | 'losers' | 'new' | 'favorites'

export default function MarketsPage() {
  const router = useRouter()
  const [selectedChain, setSelectedChain] = useState<ChainId | 'all'>('all')
  const [selectedTab, setSelectedTab] = useState<MarketTab>('top50')
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [quoteAsset, setQuoteAsset] = useState('all')
  const [marketType, setMarketType] = useState<'all' | 'spot' | 'perp'>('all')
  const [hideLowLiquidity, setHideLowLiquidity] = useState(false)
  const [sortBy, setSortBy] = useState<SortField>('volume24h')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  // Load favorites from localStorage on mount
  useEffect(() => {
    setFavorites(getFavorites())
  }, [])

  // Debounce search term (300ms) - Binance pattern
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Handle column sorting - Binance pattern: click toggles asc/desc
  const handleSort = useCallback((field: SortField) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }, [sortBy, sortOrder])

  // Handle favorite toggle
  const handleToggleFavorite = useCallback((marketId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newFavorites = toggleFavorite(marketId)
    setFavorites(new Set(newFavorites))
  }, [])

  // Fetch and filter markets
  const { markets, loading, error, total } = useMarketsData({
    chain: selectedChain,
    tab: selectedTab,
    searchTerm: debouncedSearchTerm,
    quoteAsset,
    marketType,
    hideLowLiquidity,
    sortBy,
    sortOrder,
    favorites,
  })

  // Handle retry
  const handleRetry = useCallback(() => {
    // Force refetch by updating a dependency
    setSelectedTab((prev) => prev)
  }, [])

  // Format helpers
  const formatPrice = (price: number | null): string => {
    if (price === null || price === undefined || isNaN(price) || price === 0) return '-'
    if (price < 0.0001) return `$${price.toExponential(2)}`
    if (price < 1) return `$${price.toFixed(6)}`
    return `$${price.toFixed(2)}`
  }

  const formatVolume = (volume: number | null): string => {
    if (volume === null || volume === undefined || isNaN(volume) || volume === 0) return '-'
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(2)}M`
    if (volume >= 1000) return `$${(volume / 1000).toFixed(2)}K`
    return `$${volume.toFixed(2)}`
  }

  const formatLiquidity = (liquidity: number | null): string => {
    if (liquidity === null || liquidity === undefined || isNaN(liquidity) || liquidity === 0) return '-'
    if (liquidity >= 1000000) return `$${(liquidity / 1000000).toFixed(2)}M`
    if (liquidity >= 1000) return `$${(liquidity / 1000).toFixed(2)}K`
    return `$${liquidity.toFixed(2)}`
  }

  const getChainName = (chainId: number): string => {
    const chain = CHAINS.find(c => c.chainId === chainId)
    return chain?.label || `Chain ${chainId}`
  }

  const handleTokenClick = (market: MarketRow) => {
    if (!market.tokenAddress || !market.chainId) return
    const chainId = market.chainId || 1
    router.push(`/markets/${chainId}/${market.tokenAddress}`)
  }

  // Sort indicator component
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortBy !== field) {
      return <span className="text-text-muted/30 ml-1">↕</span>
    }
    return (
      <span className="text-accent-primary ml-1">
        {sortOrder === 'asc' ? '↑' : '↓'}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="container mx-auto px-4 sm:px-6 py-6 md:py-8">
        {/* Premium Header with Search */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="mb-2 text-3xl md:text-4xl font-extrabold text-text-primary">Markets</h1>
              <p className="text-base md:text-lg text-text-muted">Multi-chain markets and hot opportunities</p>
            </div>
            {/* Global Search - Binance pattern */}
            <div className="w-full sm:w-80">
              <Input
                type="text"
                placeholder="Search by symbol or name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Premium Chain Filter - Horizontal Scrollable on Mobile */}
          <div className="mb-4">
            <div className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-thin pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              {CHAINS.map((chain) => {
                const isActive = selectedChain === chain.id
                return (
                  <button
                    key={chain.id}
                    onClick={() => setSelectedChain(chain.id)}
                    className={`
                      flex items-center gap-2 px-4 py-2.5 rounded-lg
                      text-sm font-bold transition-all duration-200 whitespace-nowrap
                      focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-main
                      min-h-[44px]
                      ${isActive
                        ? 'bg-accent-primary text-white shadow-glow'
                        : 'bg-bg-surfaceSoft text-text-muted hover:bg-bg-surface hover:text-text-primary border border-border-subtle'
                      }
                    `}
                    aria-label={`Filter by ${chain.label}`}
                    aria-pressed={isActive}
                  >
                    <span className="text-base">{chain.icon}</span>
                    <span>{chain.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Advanced Filters - Binance pattern */}
          <div className="flex flex-wrap items-center gap-3 mb-4 p-3 bg-bg-surfaceSoft/50 rounded-lg border border-border-subtle">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Quote Asset:</label>
              <select
                value={quoteAsset}
                onChange={(e) => setQuoteAsset(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              >
                <option value="all">ALL</option>
                <option value="USDT">USDT</option>
                <option value="USDC">USDC</option>
                <option value="FDUSD">FDUSD</option>
                <option value="BUSD">BUSD</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-text-muted whitespace-nowrap">Type:</label>
              <select
                value={marketType}
                onChange={(e) => setMarketType(e.target.value as 'all' | 'spot' | 'perp')}
                className="px-3 py-1.5 text-sm rounded-md bg-bg-surface border border-border-subtle text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              >
                <option value="all">ALL</option>
                <option value="spot">SPOT</option>
                <option value="perp">PERP</option>
              </select>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hideLowLiquidity}
                onChange={(e) => setHideLowLiquidity(e.target.checked)}
                className="w-4 h-4 rounded border-border-subtle text-accent-primary focus:ring-accent-primary"
              />
              <span className="text-xs font-semibold text-text-muted">Hide low liquidity</span>
            </label>
          </div>

          {/* Premium Market View Tabs */}
          <div className="mb-6 flex gap-1 md:gap-2 border-b border-border-medium overflow-x-auto scrollbar-thin">
            {([
              { id: 'top50' as const, label: 'Top 50' },
              { id: 'gainers' as const, label: 'Gainers' },
              { id: 'losers' as const, label: 'Losers' },
              { id: 'new' as const, label: 'New' },
              { id: 'favorites' as const, label: 'Favorites', icon: '⭐' },
            ]).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`
                  px-4 sm:px-6 py-3 text-sm font-bold transition-all duration-200 relative whitespace-nowrap
                  focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-1 min-h-[44px]
                  ${selectedTab === tab.id
                    ? 'text-accent-primary'
                    : 'text-text-muted hover:text-text-primary'
                  }
                `}
                aria-label={`Show ${tab.label} markets`}
                aria-pressed={selectedTab === tab.id}
              >
                {tab.icon && <span className="mr-1">{tab.icon}</span>}
                {tab.label}
                {selectedTab === tab.id && (
                  <>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary"></span>
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <ErrorBanner
            error={error}
            onRetry={handleRetry}
            tag="markets"
          />
        )}

        {/* Markets Table (Desktop) / Cards (Mobile) */}
        <Card variant="surface" className="overflow-hidden border-border-subtle">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[1000px]">
              <thead className="border-b border-border-medium bg-bg-surfaceSoft/95 backdrop-blur-sm sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider w-12">
                    {/* Star column */}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                    Token
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider cursor-pointer hover:text-text-primary transition-colors"
                      onClick={() => handleSort('price')}>
                    Price <SortIndicator field="price" />
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider cursor-pointer hover:text-text-primary transition-colors"
                      onClick={() => handleSort('change24h')}>
                    24h Change <SortIndicator field="change24h" />
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider cursor-pointer hover:text-text-primary transition-colors"
                      onClick={() => handleSort('volume24h')}>
                    24h Volume <SortIndicator field="volume24h" />
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider w-20">
                    7d
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                    Chain
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                    DEX
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase tracking-wider cursor-pointer hover:text-text-primary transition-colors"
                      onClick={() => handleSort('liquidityUsd')}>
                    Liquidity <SortIndicator field="liquidityUsd" />
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                    Risk
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading && markets.length === 0 ? (
                  <MarketRowSkeleton count={10} />
                ) : markets.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-12 text-center text-text-muted">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-12 h-12 text-text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p className="text-sm font-medium">
                          {searchTerm ? `No results for "${searchTerm}"` : 'No markets found'}
                        </p>
                        <p className="text-xs text-text-muted/70">Try selecting a different chain or filter</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  markets.map((market) => {
                    const chainId = market.chainId || 1
                    const chainName = market.chain || getChainName(chainId)
                    const change24h = market.change24h || 0
                    const isPositive = change24h >= 0
                    const favorited = isFavorite(market.id)

                    return (
                      <tr
                        key={market.id}
                        className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 hover:shadow-sm transition-all cursor-pointer group"
                        onClick={() => handleTokenClick(market)}
                      >
                        <td className="px-4 py-3">
                          <button
                            onClick={(e) => handleToggleFavorite(market.id, e)}
                            className="text-lg transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-accent-primary rounded"
                            aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            {favorited ? (
                              <span className="text-yellow-400">⭐</span>
                            ) : (
                              <span className="text-text-muted/30 group-hover:text-yellow-400/50">☆</span>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {market.logoUrl ? (
                              <img
                                src={market.logoUrl}
                                alt={market.symbol}
                                className="h-8 w-8 rounded-full border border-border-subtle"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.style.display = 'none'
                                  if (target.nextElementSibling) {
                                    (target.nextElementSibling as HTMLElement).style.display = 'flex'
                                  }
                                }}
                              />
                            ) : null}
                            <div className={`flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-bg-surfaceSoft ${market.logoUrl ? 'hidden' : ''}`}>
                              <span className="text-xs font-bold text-text-secondary">
                                {market.baseSymbol[0] || '?'}
                              </span>
                            </div>
                            <div>
                              <div className="font-bold text-sm sm:text-base text-text-primary group-hover:text-accent-primary transition-colors">
                                {market.symbol}
                              </div>
                              {market.name && (
                                <div className="text-xs text-text-muted">{market.name}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-semibold text-sm sm:text-base text-text-primary">
                            {formatPrice(market.price)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className={`font-bold text-sm ${isPositive ? 'text-success' : 'text-danger'}`}>
                            {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}%
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-medium text-sm text-text-primary">
                            {formatVolume(market.volume24h)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Sparkline symbol={market.symbol.replace('/', '')} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase bg-bg-surfaceSoft border border-border-subtle text-text-muted">
                            {chainName}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-xs font-medium text-text-muted">
                            {market.dex || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-medium text-sm text-text-primary">
                            {formatLiquidity(market.liquidityUsd)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <MarketRiskBadge
                            riskLevel={market.risk?.toLowerCase() || 'medium'}
                            riskScore={market.risk === 'Low' ? 25 : market.risk === 'Medium' ? 50 : 75}
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleTokenClick(market)
                            }}
                            className="text-xs"
                          >
                            Trade
                          </Button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3 p-4">
            {loading && markets.length === 0 ? (
              <MarketCardSkeleton count={5} />
            ) : markets.length === 0 ? (
              <div className="text-center py-12 text-text-muted">
                <svg className="w-12 h-12 text-text-muted/50 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-sm font-medium">
                  {searchTerm ? `No results for "${searchTerm}"` : 'No markets found'}
                </p>
              </div>
            ) : (
              markets.map((market) => {
                const chainId = market.chainId || 1
                const chainName = market.chain || getChainName(chainId)
                const change24h = market.change24h || 0
                const isPositive = change24h >= 0
                const favorited = isFavorite(market.id)

                return (
                  <div
                    key={market.id}
                    onClick={() => handleTokenClick(market)}
                    className="border border-border-subtle rounded-lg p-4 bg-bg-surface hover:bg-bg-surfaceSoft hover:shadow-md transition-all cursor-pointer"
                  >
                    {/* Line 1: [STAR] SYMBOL (PRICE) */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <button
                          onClick={(e) => handleToggleFavorite(market.id, e)}
                          className="text-lg transition-all hover:scale-110 focus:outline-none flex-shrink-0"
                          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          {favorited ? (
                            <span className="text-yellow-400">⭐</span>
                          ) : (
                            <span className="text-text-muted/30">☆</span>
                          )}
                        </button>
                        {market.logoUrl ? (
                          <img
                            src={market.logoUrl}
                            alt={market.symbol}
                            className="h-10 w-10 rounded-full border border-border-subtle flex-shrink-0"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-bg-surfaceSoft flex-shrink-0">
                            <span className="text-sm font-bold text-text-secondary">
                              {market.baseSymbol[0] || '?'}
                            </span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-base text-text-primary truncate">
                            {market.symbol}
                          </div>
                          {market.name && (
                            <div className="text-xs text-text-muted truncate">{market.name}</div>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <div className="font-semibold text-base text-text-primary">
                          {formatPrice(market.price)}
                        </div>
                      </div>
                    </div>

                    {/* Line 2: 24h change, 24h volume */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="text-xs text-text-muted mb-0.5">24h Change</div>
                          <div className={`font-bold text-sm ${isPositive ? 'text-success' : 'text-danger'}`}>
                            {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}%
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-text-muted mb-0.5">24h Volume</div>
                          <div className="font-medium text-sm text-text-primary">
                            {formatVolume(market.volume24h)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Line 3: chain, risk badge, Trade button */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold uppercase bg-bg-surfaceSoft border border-border-subtle text-text-muted">
                          {chainName}
                        </span>
                        <MarketRiskBadge
                          riskLevel={market.risk?.toLowerCase() || 'medium'}
                          riskScore={market.risk === 'Low' ? 25 : market.risk === 'Medium' ? 50 : 75}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleTokenClick(market)
                        }}
                        className="text-xs"
                      >
                        Trade
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

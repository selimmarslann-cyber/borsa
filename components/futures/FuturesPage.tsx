'use client'

// Futures/Perps Trading Page
// Binance Futures-style UI for non-custodial perpetual trading

import { useState, useEffect } from 'react'
import { WalletConnect, type WalletAccount } from '../WalletConnect'
import { FuturesMarketList } from './FuturesMarketList'
import { FuturesChart } from './FuturesChart'
import { FuturesOrderForm } from './FuturesOrderForm'
import { FuturesPositions } from './FuturesPositions'
import { Card } from '../ui/Card'
import { Tabs, Tab } from '../ui/Tabs'
import type { ChainId } from '@/types/chain'

export function FuturesPage() {
  const [walletAccount, setWalletAccount] = useState<WalletAccount | null>(null)
  const [selectedChain, setSelectedChain] = useState<ChainId>('arbitrum')
  const [selectedMarket, setSelectedMarket] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'positions' | 'orders' | 'fills'>('positions')

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">

      {/* Main Layout */}
      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-12 gap-4">
          {/* Left: Market List */}
          <div className="col-span-12 lg:col-span-3">
            <Card variant="surface" className="h-[calc(100vh-120px)]">
              <FuturesMarketList
                chain={selectedChain}
                selectedMarket={selectedMarket}
                onSelectMarket={setSelectedMarket}
                onSelectChain={setSelectedChain}
              />
            </Card>
          </div>

          {/* Center: Chart + Positions */}
          <div className="col-span-12 lg:col-span-6">
            <div className="space-y-4">
              {/* Chart */}
              <Card variant="surface" className="h-[400px]">
                {selectedMarket ? (
                  <FuturesChart
                    chain={selectedChain}
                    symbol={selectedMarket}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-text-muted">
                    Select a market to view chart
                  </div>
                )}
              </Card>

              {/* Positions / Orders / Fills Tabs */}
              <Card variant="surface">
                <Tabs value={activeTab} onChange={setActiveTab}>
                  <Tab value="positions">Positions</Tab>
                  <Tab value="orders">Open Orders</Tab>
                  <Tab value="fills">Fills</Tab>
                </Tabs>

                <div className="mt-4">
                  {activeTab === 'positions' && (
                    <FuturesPositions
                      chain={selectedChain}
                      walletAddress={walletAccount?.address}
                    />
                  )}
                  {activeTab === 'orders' && (
                    <div className="p-4 text-center text-text-muted">
                      Open orders (from perp providers)
                    </div>
                  )}
                  {activeTab === 'fills' && (
                    <div className="p-4 text-center text-text-muted">
                      Fill history (from perp providers)
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* Right: Order Form */}
          <div className="col-span-12 lg:col-span-3">
            <Card variant="surface" className="h-[calc(100vh-120px)]">
              {walletAccount ? (
                <FuturesOrderForm
                  chain={selectedChain}
                  symbol={selectedMarket || ''}
                  walletAddress={walletAccount.address}
                />
              ) : (
                <div className="flex h-full items-center justify-center p-4">
                  <div className="text-center">
                    <p className="text-text-muted mb-4">Connect wallet to trade</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}


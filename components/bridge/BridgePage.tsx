'use client'

// Bridge Page Component
// Multi-chain bridge interface (Binance-style, non-custodial)

import { useState, useEffect } from 'react'
import { WalletConnect, type WalletAccount } from '../WalletConnect'
import { BridgeForm } from './BridgeForm'
import { BridgeInfo } from './BridgeInfo'
import { Card } from '../ui/Card'
import type { ChainId } from '@/types/chain'
import { BRIDGE_CONFIG } from '@/lib/bridge/config'

interface BridgePageProps {
  initialFromChain?: ChainId
  initialToChain?: ChainId
  initialFromToken?: string | null
  initialToToken?: string | null
  initialAmount?: string | null
}

export function BridgePage({
  initialFromChain = 'ethereum',
  initialToChain = 'arbitrum',
  initialFromToken = null,
  initialToToken = null,
  initialAmount = null,
}: BridgePageProps = {}) {
  const [walletAccount, setWalletAccount] = useState<WalletAccount | null>(null)
  const [fromChain, setFromChain] = useState<ChainId>(initialFromChain)
  const [toChain, setToChain] = useState<ChainId>(initialToChain)

  // Get network chain ID from our ChainId
  const getNetworkChainId = (chainId: ChainId): number => {
    return BRIDGE_CONFIG.chainMap[chainId] || 0
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold">Bridge</h1>
        <div className="mx-auto max-w-2xl">
          {/* Info Card */}
          <Card variant="surface" className="mb-6 p-4">
            <BridgeInfo />
          </Card>

          {/* Bridge Form */}
          <Card variant="surface" className="p-6">
            <BridgeForm
              fromChain={fromChain}
              toChain={toChain}
              fromChainId={getNetworkChainId(fromChain)}
              toChainId={getNetworkChainId(toChain)}
              walletAddress={walletAccount?.address}
              onFromChainChange={setFromChain}
              onToChainChange={setToChain}
              initialFromToken={initialFromToken}
              initialToToken={initialToToken}
              initialAmount={initialAmount}
            />
          </Card>
        </div>
      </div>
    </div>
  )
}


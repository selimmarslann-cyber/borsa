// Bridge Page
// Multi-chain bridge interface (non-custodial)
// Supports query params for pre-filling bridge form (for cross-chain trading)

'use client'

import { BridgePage } from '@/components/bridge/BridgePage'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { ChainId } from '@/types/chain'
import { BRIDGE_CONFIG } from '@/lib/bridge/config'

export default function Bridge() {
  const searchParams = useSearchParams()
  const [initialFromChain, setInitialFromChain] = useState<ChainId>('ethereum')
  const [initialToChain, setInitialToChain] = useState<ChainId>('arbitrum')
  const [initialFromToken, setInitialFromToken] = useState<string | null>(null)
  const [initialToToken, setInitialToToken] = useState<string | null>(null)
  const [initialAmount, setInitialAmount] = useState<string | null>(null)

  useEffect(() => {
    // Read query params for pre-filling bridge form
    const fromChainId = searchParams.get('fromChainId')
    const toChainId = searchParams.get('toChainId')
    const fromToken = searchParams.get('fromToken')
    const toToken = searchParams.get('toToken')
    const amount = searchParams.get('amount')

    // Map chain IDs to ChainId types
    if (fromChainId) {
      const chainIdNum = parseInt(fromChainId)
      const chain = Object.entries(BRIDGE_CONFIG.chainMap).find(
        ([, id]) => id === chainIdNum
      )?.[0] as ChainId
      if (chain) setInitialFromChain(chain)
    }

    if (toChainId) {
      const chainIdNum = parseInt(toChainId)
      const chain = Object.entries(BRIDGE_CONFIG.chainMap).find(
        ([, id]) => id === chainIdNum
      )?.[0] as ChainId
      if (chain) setInitialToChain(chain)
    }

    if (fromToken) setInitialFromToken(fromToken)
    if (toToken) setInitialToToken(toToken)
    if (amount) setInitialAmount(amount)
  }, [searchParams])

  return (
    <BridgePage
      initialFromChain={initialFromChain}
      initialToChain={initialToChain}
      initialFromToken={initialFromToken}
      initialToToken={initialToToken}
      initialAmount={initialAmount}
    />
  )
}


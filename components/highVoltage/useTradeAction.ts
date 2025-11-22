// useTradeAction Hook
// Shared hook for handling trade actions with cross-chain bridge detection

import { useRouter } from 'next/navigation'
import { useWallet } from '@/hooks/useWallet'
import { buildBridgeParamsForMarket, buildBridgeUrl, isBridgeNeeded } from '@/lib/trading/bridgeHelpers'
import type { HighVoltageToken } from '@/types/highVoltage'

export function useTradeAction() {
  const router = useRouter()
  const { chainId: userChainId } = useWallet()

  const handleTrade = (token: HighVoltageToken) => {
    if (!token.tokenAddress || !token.chainId) return

    // Check if bridge is needed (cross-chain trade)
    if (isBridgeNeeded(userChainId, token.chainId)) {
      const bridgeParams = buildBridgeParamsForMarket(userChainId, token)
      if (bridgeParams) {
        const bridgeUrl = buildBridgeUrl(bridgeParams)
        router.push(bridgeUrl)
        return
      }
    }

    // Same chain - go to trade page
    router.push(`/markets/${token.chainId}/${token.tokenAddress}`)
  }

  return { handleTrade }
}


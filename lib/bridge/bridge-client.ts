// Bridge Aggregator Client
// Integrates with Socket/Bungee API for multi-chain bridging
// Non-custodial: only returns route and tx data, user signs and sends

import { BRIDGE_CONFIG } from './config'
import type {
  BridgeRoute,
  BridgeQuoteRequest,
  BridgeToken,
  BridgeChain,
  BridgeProtocol,
} from '@/types/bridge'
import type { ChainId } from '@/types/chain'

/**
 * Bridge Client
 * Handles communication with bridge aggregator APIs
 */
export class BridgeClient {
  private baseUrl = BRIDGE_CONFIG.socket.baseUrl
  private apiKey = BRIDGE_CONFIG.socket.apiKey

  /**
   * Get supported chains from aggregator
   */
  async getSupportedChains(): Promise<BridgeChain[]> {
    try {
      const response = await fetch(`${this.baseUrl}/supported/chains`, {
        headers: {
          'Accept': 'application/json',
          ...(this.apiKey ? { 'API-KEY': this.apiKey } : {}),
        },
      })

      if (!response.ok) {
        throw new Error(`Socket API error: ${response.statusText}`)
      }

      const data = await response.json()
      // Map Socket's response to our BridgeChain format
      return data.result?.map((chain: any) => ({
        chainId: chain.chainId,
        name: chain.name,
        nativeCurrency: chain.nativeCurrency || {
          name: chain.currency,
          symbol: chain.currency,
          decimals: 18,
        },
      })) || []
    } catch (error) {
      console.error('Error fetching supported chains:', error)
      // Return fallback from config
      return this.getChainsFromConfig()
    }
  }

  /**
   * Get chains from config (fallback)
   */
  private getChainsFromConfig(): BridgeChain[] {
    const { chainMap } = BRIDGE_CONFIG
    return Object.entries(chainMap).map(([chainId, networkId]) => ({
      chainId: networkId,
      name: chainId.charAt(0).toUpperCase() + chainId.slice(1).replace('-', ' '),
      nativeCurrency: {
        name: 'ETH',
        symbol: 'ETH',
        decimals: 18,
      },
    }))
  }

  /**
   * Get supported tokens for a chain
   */
  async getSupportedTokens(chainId: number): Promise<BridgeToken[]> {
    try {
      const response = await fetch(`${this.baseUrl}/token-lists/${chainId}`, {
        headers: {
          'Accept': 'application/json',
          ...(this.apiKey ? { 'API-KEY': this.apiKey } : {}),
        },
      })

      if (!response.ok) {
        throw new Error(`Socket API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.result?.map((token: any) => ({
        address: token.address,
        symbol: token.symbol,
        name: token.name,
        decimals: token.decimals,
        logoURI: token.logoURI,
        chainId,
        isNative: token.address === '0x0000000000000000000000000000000000000000' || token.isNative,
      })) || []
    } catch (error) {
      console.error('Error fetching supported tokens:', error)
      // Return fallback from config
      return this.getTokensFromConfig(chainId)
    }
  }

  /**
   * Get tokens from config (fallback)
   */
  private getTokensFromConfig(chainId: number): BridgeToken[] {
    const chainKey = Object.entries(BRIDGE_CONFIG.chainMap).find(
      ([_, id]) => id === chainId
    )?.[0]

    if (!chainKey) {
      return []
    }

    const tokens = BRIDGE_CONFIG.commonTokens[chainKey] || []
    return tokens.map((token) => ({
      ...token,
      chainId,
    }))
  }

  /**
   * Get best route for bridging
   */
  async getBestRoute(request: BridgeQuoteRequest): Promise<BridgeRoute | null> {
    try {
      // Convert our ChainId to network chain ID
      const fromChainId = typeof request.fromChainId === 'string'
        ? BRIDGE_CONFIG.chainMap[request.fromChainId] || 0
        : request.fromChainId

      const toChainId = typeof request.toChainId === 'string'
        ? BRIDGE_CONFIG.chainMap[request.toChainId] || 0
        : request.toChainId

      if (!fromChainId || !toChainId) {
        throw new Error('Invalid chain IDs')
      }

      // Socket API quote request
      const socketRequest = {
        fromChainId,
        toChainId,
        fromTokenAddress: request.fromTokenAddress,
        toTokenAddress: request.toTokenAddress,
        fromAmount: request.amount,
        userAddress: request.userAddress || '0x0000000000000000000000000000000000000000',
      }

      const response = await fetch(`${this.baseUrl}/quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(this.apiKey ? { 'API-KEY': this.apiKey } : {}),
        },
        body: JSON.stringify(socketRequest),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Socket API error: ${response.statusText}`)
      }

      const data = await response.json()

      // Socket returns routes array, get the best one (first/best option)
      const route = data.result?.routes?.[0]
      if (!route) {
        return null // No route found
      }

      // Map Socket route to our BridgeRoute format
      return this.mapSocketRouteToBridgeRoute(route, request)
    } catch (error) {
      console.error('Error fetching bridge route:', error)
      throw error
    }
  }

  /**
   * Map Socket API route to BridgeRoute format
   */
  private mapSocketRouteToBridgeRoute(
    socketRoute: any,
    request: BridgeQuoteRequest
  ): BridgeRoute {
    // Extract protocol name
    const protocolName = socketRoute.protocolName || 'Socket'
    const protocol: BridgeProtocol = this.getProtocolFromName(protocolName)

    // Calculate estimated received (fromAmount - fees)
    const fromAmount = BigInt(socketRoute.fromAmount || request.amount)
    const toAmount = BigInt(socketRoute.toAmount || '0')
    const feeAmount = fromAmount - toAmount

    // Get token decimals (default 18)
    const fromTokenDecimals = socketRoute.fromToken?.decimals || 18
    const toTokenDecimals = socketRoute.toToken?.decimals || 18

    return {
      routeId: socketRoute.routeId || `route-${Date.now()}`,
      fromChain: request.fromChainId as ChainId,
      toChain: request.toChainId as ChainId,
      fromToken: {
        address: request.fromTokenAddress,
        symbol: socketRoute.fromToken?.symbol || '',
        decimals: fromTokenDecimals,
        amount: socketRoute.fromAmount || request.amount,
      },
      toToken: {
        address: request.toTokenAddress,
        symbol: socketRoute.toToken?.symbol || '',
        decimals: toTokenDecimals,
        amount: socketRoute.toAmount || '0',
      },
      protocol,
      protocolName,
      estimatedReceived: this.formatAmount(toAmount.toString(), toTokenDecimals),
      feeAmount: this.formatAmount(feeAmount.toString(), fromTokenDecimals),
      feeToken: socketRoute.fromToken?.symbol || '',
      estimatedTime: socketRoute.serviceTime || 600, // Default 10 minutes
      txData: {
        to: socketRoute.txTarget || socketRoute.contractAddress || '',
        data: socketRoute.txData || socketRoute.callData || '0x',
        value: socketRoute.value || '0',
        gasLimit: socketRoute.gasLimit?.toString(),
        gasPrice: socketRoute.gasPrice?.toString(),
      },
      minAmount: socketRoute.minAmount,
      maxAmount: socketRoute.maxAmount,
    }
  }

  /**
   * Get protocol from name
   */
  private getProtocolFromName(name: string): BridgeProtocol {
    const nameLower = name.toLowerCase()
    if (nameLower.includes('stargate')) return 'stargate'
    if (nameLower.includes('axelar')) return 'axelar'
    if (nameLower.includes('hop')) return 'hop'
    if (nameLower.includes('across')) return 'across'
    if (nameLower.includes('orbiter')) return 'orbiter'
    return 'socket' // Default to socket
  }

  /**
   * Format amount from smallest unit to readable format
   */
  private formatAmount(amount: string, decimals: number): string {
    const amountBigInt = BigInt(amount)
    const divisor = BigInt(10 ** decimals)
    const whole = amountBigInt / divisor
    const fraction = amountBigInt % divisor
    
    if (fraction === BigInt(0)) {
      return whole.toString()
    }
    
    const fractionStr = fraction.toString().padStart(decimals, '0')
    const trimmed = fractionStr.replace(/0+$/, '')
    return `${whole}.${trimmed}`
  }

  /**
   * Get user token balance (read-only, non-custodial)
   */
  async getTokenBalance(
    chainId: number,
    tokenAddress: string,
    userAddress: string
  ): Promise<string> {
    // In production, this would call the token contract's balanceOf
    // For now, return '0' (frontend should handle this via ethers.js/wagmi)
    return '0'
  }
}

// Singleton instance
export const bridgeClient = new BridgeClient()


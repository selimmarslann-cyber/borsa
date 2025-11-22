'use client'

// Bridge Form Component
// Main bridge interface for selecting chains, tokens, and amounts

import { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import type { ChainId } from '@/types/chain'
import type { BridgeToken, BridgeRoute } from '@/types/bridge'
import { BRIDGE_CONFIG } from '@/lib/bridge/config'

interface BridgeFormProps {
  fromChain: ChainId
  toChain: ChainId
  fromChainId: number
  toChainId: number
  walletAddress?: string
  onFromChainChange: (chain: ChainId) => void
  onToChainChange: (chain: ChainId) => void
  initialFromToken?: string | null
  initialToToken?: string | null
  initialAmount?: string | null
}

export function BridgeForm({
  fromChain,
  toChain,
  fromChainId,
  toChainId,
  walletAddress,
  onFromChainChange,
  onToChainChange,
  initialFromToken = null,
  initialToToken = null,
  initialAmount = null,
}: BridgeFormProps) {
  const [fromToken, setFromToken] = useState<BridgeToken | null>(null)
  const [toToken, setToToken] = useState<BridgeToken | null>(null)
  const [amount, setAmount] = useState(initialAmount || '')
  const [route, setRoute] = useState<BridgeRoute | null>(null)
  const [loading, setLoading] = useState(false)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [fromTokens, setFromTokens] = useState<BridgeToken[]>([])
  const [toTokens, setToTokens] = useState<BridgeToken[]>([])

  // Fetch tokens for both chains
  useEffect(() => {
    fetchTokens(fromChainId, 'from')
    fetchTokens(toChainId, 'to')
  }, [fromChainId, toChainId])

  // Auto-select tokens (use initial values if provided, else defaults)
  useEffect(() => {
    if (fromTokens.length > 0 && !fromToken) {
      if (initialFromToken) {
        // Try to find token by address
        const token = fromTokens.find((t) => t.address.toLowerCase() === initialFromToken.toLowerCase())
        setFromToken(token || fromTokens[0])
      } else {
        setFromToken(fromTokens[0])
      }
    }
  }, [fromTokens, fromToken, initialFromToken])

  useEffect(() => {
    if (toTokens.length > 0 && !toToken) {
      if (initialToToken) {
        // Try to find token by address
        const token = toTokens.find((t) => t.address.toLowerCase() === initialToToken.toLowerCase())
        setToToken(token || toTokens[0])
      } else {
        // Try to find same token on destination chain, else select first
        const sameToken = toTokens.find((t) => t.symbol === fromToken?.symbol)
        setToToken(sameToken || toTokens[0])
      }
    }
  }, [toTokens, toToken, fromToken, initialToToken])

  // Fetch quote when amount changes
  useEffect(() => {
    if (amount && parseFloat(amount) > 0 && fromToken && toToken) {
      const timer = setTimeout(() => {
        fetchQuote()
      }, 500) // Debounce 500ms

      return () => clearTimeout(timer)
    } else {
      setRoute(null)
    }
  }, [amount, fromToken, toToken, fromChainId, toChainId])

  const fetchTokens = async (chainId: number, type: 'from' | 'to') => {
    try {
      const res = await fetch(`/api/bridge/tokens?chainId=${chainId}`)
      const data = await res.json()
      
      if (type === 'from') {
        setFromTokens(data.tokens || [])
      } else {
        setToTokens(data.tokens || [])
      }
    } catch (error) {
      console.error('Error fetching tokens:', error)
    }
  }

  const fetchQuote = async () => {
    if (!fromToken || !toToken || !amount || parseFloat(amount) <= 0) {
      return
    }

    setQuoteLoading(true)
    setError(null)

    try {
      // Convert amount to smallest unit
      const amountInSmallestUnit = BigInt(Math.floor(parseFloat(amount) * 10 ** fromToken.decimals)).toString()

      const response = await fetch('/api/bridge/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromChainId: fromChain,
          toChainId: toChain,
          fromTokenAddress: fromToken.address,
          toTokenAddress: toToken.address,
          amount: amountInSmallestUnit,
          userAddress: walletAddress || '0x0000000000000000000000000000000000000000',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch bridge quote')
      }

      setRoute(data.route)
    } catch (error: any) {
      console.error('Error fetching quote:', error)
      setError(error.message || 'Failed to fetch bridge route')
      setRoute(null)
    } finally {
      setQuoteLoading(false)
    }
  }

  const handleBridge = async () => {
    if (!route || !walletAddress) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Send transaction via wallet
      if (window.ethereum) {
        // Switch to from chain if needed
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${fromChainId.toString(16)}` }],
          })
        } catch (switchError: any) {
          // Chain not added, try to add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: `0x${fromChainId.toString(16)}`,
                chainName: fromChain,
                nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                rpcUrls: [BRIDGE_CONFIG.socket.baseUrl],
              }],
            })
          } else {
            throw switchError
          }
        }

        // Mock bridge transaction
        console.log('Mock bridge tx:', {
          from: walletAddress,
          to: route.txData.to,
          value: route.txData.value,
          data: route.txData.data,
          protocol: route.protocolName,
        })
        alert('Mock bridge transaction prepared. In production, this would be sent to your wallet for signing.')
        setAmount('')
        setRoute(null)
      } else {
        throw new Error('MetaMask or Web3 wallet not found')
      }
    } catch (error: any) {
      console.error('Error bridging:', error)
      setError(error.message || 'Failed to execute bridge transaction')
    } finally {
      setLoading(false)
    }
  }

  const availableChains: ChainId[] = ['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'zksync-era', 'bsc']

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Bridge Tokens</h2>

      {/* From Chain */}
      <div>
        <label className="mb-2 block text-sm text-text-muted">From Network</label>
        <select
          value={fromChain}
          onChange={(e) => onFromChainChange(e.target.value as ChainId)}
          className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
        >
          {availableChains.map((chain) => (
            <option key={chain} value={chain}>
              {chain.charAt(0).toUpperCase() + chain.slice(1).replace('-', ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* To Chain */}
      <div>
        <label className="mb-2 block text-sm text-text-muted">To Network</label>
        <select
          value={toChain}
          onChange={(e) => onToChainChange(e.target.value as ChainId)}
          className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
        >
          {availableChains.filter((c) => c !== fromChain).map((chain) => (
            <option key={chain} value={chain}>
              {chain.charAt(0).toUpperCase() + chain.slice(1).replace('-', ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* From Token */}
      <div>
        <label className="mb-2 block text-sm text-text-muted">Token</label>
        <select
          value={fromToken?.address || ''}
          onChange={(e) => {
            const token = fromTokens.find((t) => t.address === e.target.value)
            setFromToken(token || null)
          }}
          className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
        >
          {fromTokens.map((token) => (
            <option key={token.address} value={token.address}>
              {token.symbol} - {token.name}
            </option>
          ))}
        </select>
      </div>

      {/* Amount */}
      <div>
        <label className="mb-2 block text-sm text-text-muted">Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          step="0.00000001"
          className="w-full rounded border border-border-subtle bg-bg-surface px-3 py-2 text-text-primary"
        />
        {walletAddress && fromToken && (
          <p className="mt-1 text-xs text-text-muted">
            Balance: Loading... (read from on-chain)
          </p>
        )}
      </div>

      {/* Route Info */}
      {quoteLoading && (
        <div className="rounded border border-border-subtle bg-bg-surfaceSoft p-3 text-center text-sm text-text-muted">
          Finding best route...
        </div>
      )}

      {route && !quoteLoading && (
        <div className="space-y-3 rounded border border-border-subtle bg-bg-surfaceSoft p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Route:</span>
            <span className="text-sm font-medium text-text-primary">
              {fromChain} → {toChain} via {route.protocolName}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">You will receive:</span>
            <span className="text-sm font-semibold text-accent-primary">
              ~{route.estimatedReceived} {route.toToken.symbol}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Bridge fee:</span>
            <span className="text-sm text-text-primary">
              ~{route.feeAmount} {route.feeToken}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Estimated time:</span>
            <span className="text-sm text-text-primary">
              ~{Math.ceil(route.estimatedTime / 60)} minutes
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded border border-danger bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Bridge Button */}
      <Button
        variant="primary"
        onClick={handleBridge}
        disabled={loading || !route || !walletAddress || !amount || parseFloat(amount) <= 0}
        className="w-full"
      >
        {loading ? 'Bridging...' : walletAddress ? 'Bridge Now' : 'Connect Wallet to Bridge'}
      </Button>

      {route && (
        <p className="text-center text-xs text-text-muted">
          Transaction will be sent directly from your wallet to {route.protocolName}.
          We never hold your funds.
        </p>
      )}
    </div>
  )
}


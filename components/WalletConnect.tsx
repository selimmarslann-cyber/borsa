'use client'

// Connect Wallet Component
// Non-custodial: user connects their own wallet (MetaMask, WalletConnect, etc.)

import { useState, useEffect } from 'react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { walletConnector } from '@/lib/wallets/wallet-connector'
import type { WalletType } from '@/lib/wallets/wallet-connector'

export interface WalletAccount {
  address: string
  chainId: number
  chainName: string
  walletType?: string
}

interface WalletConnectProps {
  onConnect?: (account: WalletAccount) => void
  onDisconnect?: () => void
}

export function WalletConnect({ onConnect, onDisconnect }: WalletConnectProps) {
  const [account, setAccount] = useState<WalletAccount | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if wallet is already connected
  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      return
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (accounts.length > 0) {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' })
        const chainName = getChainName(parseInt(chainId as string, 16))
        setAccount({
          address: accounts[0],
          chainId: parseInt(chainId as string, 16),
          chainName,
        })
        onConnect?.({
          address: accounts[0],
          chainId: parseInt(chainId as string, 16),
          chainName,
        })
      }
    } catch (err) {
      console.error('Error checking wallet connection:', err)
    }
  }

  const [availableWallets, setAvailableWallets] = useState<WalletType[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const wallets = walletConnector.detectInstalledWallets()
      setAvailableWallets(wallets)
    }
  }, [])

  const connectWallet = async (walletType?: WalletType) => {
    setConnecting(true)
    setError(null)

    try {
      // Auto-detect or use specified wallet type
      const walletToUse = walletType || (availableWallets.length > 0 ? availableWallets[0] : 'metamask')
      
      const walletAccount = await walletConnector.connectWallet(walletToUse)

      if (!walletAccount) {
        throw new Error('Failed to connect wallet')
      }

      setAccount(walletAccount)
      onConnect?.(walletAccount)

      // Listen for account changes (if supported)
      if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)
      }
    } catch (err: any) {
      console.error('Error connecting wallet:', err)
      setError(err.message || 'Failed to connect wallet')
    } finally {
      setConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    onDisconnect?.()
    
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      disconnectWallet()
    } else {
      // Account changed
      checkConnection()
    }
  }

  const handleChainChanged = () => {
    // Chain changed, reload page or update state
    window.location.reload()
  }

  const formatAddress = (address: string) => {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const getChainName = (chainId: number): string => {
    const chains: Record<number, string> = {
      1: 'Ethereum',
      56: 'BSC',
      137: 'Polygon',
      42161: 'Arbitrum',
      10: 'Optimism',
      8453: 'Base',
      324: 'zkSync Era',
    }
    return chains[chainId] || `Chain ${chainId}`
  }

  if (account) {
    return (
      <Card variant="surface" className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-accent-primary"></div>
            <div>
              <div className="text-sm font-medium text-text-primary">
                {formatAddress(account.address)}
              </div>
              <div className="text-xs text-text-muted">{account.chainName}</div>
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={disconnectWallet}
          >
            Disconnect
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card variant="surface" className="p-4">
      <div className="flex flex-col items-center gap-4">
        {availableWallets.length > 0 ? (
          <div className="w-full space-y-2">
            {availableWallets.slice(0, 3).map((wallet) => (
              <Button
                key={wallet}
                variant="outline"
                onClick={() => connectWallet(wallet)}
                disabled={connecting}
                className="w-full"
              >
                {connecting ? 'Connecting...' : `Connect ${wallet.charAt(0).toUpperCase() + wallet.slice(1)}`}
              </Button>
            ))}
          </div>
        ) : (
          <Button
            variant="primary"
            onClick={() => connectWallet('metamask')}
            disabled={connecting}
          >
            {connecting ? 'Connecting...' : 'Connect Wallet'}
          </Button>
        )}
        {error && (
          <p className="text-sm text-danger">{error}</p>
        )}
        <p className="text-xs text-text-muted text-center">
          Connect your wallet to trade. We never hold your funds.
        </p>
      </div>
    </Card>
  )
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, handler: (...args: any[]) => void) => void
      removeListener: (event: string, handler: (...args: any[]) => void) => void
    }
  }
}


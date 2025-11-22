'use client'

// Premium Wallet Hook
// Manual disconnect only - Wallet stays connected unless user disconnects

import { useState, useEffect, useCallback } from 'react'

export interface WalletAccount {
  address: string
  chainId: number
  chainName: string
}

const WALLET_STORAGE_KEY = 'nonex_wallet'

const CHAIN_MAP: Record<number, string> = {
  1: 'Ethereum',
  56: 'BSC',
  137: 'Polygon',
  42161: 'Arbitrum',
  10: 'Optimism',
  8453: 'Base',
  324: 'zkSync Era',
}

export function useWallet() {
  const [address, setAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  // Load wallet from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return

    const stored = localStorage.getItem(WALLET_STORAGE_KEY)
    if (stored) {
      try {
        const data = JSON.parse(stored)
        setAddress(data.address)
        setChainId(data.chainId)

        // Verify it's still connected
        checkConnection(data.address)
      } catch (e) {
        console.error('Failed to parse stored wallet:', e)
      }
    }

    // Check if wallet is already connected (auto-connect)
    if (window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0 && accounts[0]) {
            window.ethereum!
              .request({ method: 'eth_chainId' })
              .then((chainId: string) => {
                const chainIdNum = parseInt(chainId as string, 16)
                setAddress(accounts[0])
                setChainId(chainIdNum)
                saveWallet(accounts[0], chainIdNum)
              })
          }
        })
        .catch(console.error)

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

      return () => {
        window.ethereum?.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum?.removeListener('chainChanged', handleChainChanged)
      }
    }
  }, [])

  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length > 0 && accounts[0]) {
      // Account changed or reconnected - update state
      window.ethereum!
        .request({ method: 'eth_chainId' })
        .then((chainId: string) => {
          const chainIdNum = parseInt(chainId as string, 16)
          setAddress(accounts[0])
          setChainId(chainIdNum)
          saveWallet(accounts[0], chainIdNum)
        })
    }
    // If accounts.length === 0, wallet disconnected externally
    // BUT we don't auto-disconnect - user must manually disconnect
    // This prevents wallet from disconnecting on its own
  }, [])

  const handleChainChanged = useCallback(() => {
    window.location.reload()
  }, [])

  const checkConnection = async (addressToCheck: string) => {
    if (typeof window === 'undefined' || !window.ethereum) return

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (accounts.length > 0 && accounts[0] === addressToCheck) {
        // Still connected
        const chainId = await window.ethereum.request({ method: 'eth_chainId' })
        const chainIdNum = parseInt(chainId as string, 16)
        setChainId(chainIdNum)
      }
    } catch (e) {
      console.error('Failed to check connection:', e)
    }
  }

  const saveWallet = (addr: string, chainIdNum: number) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify({ address: addr, chainId: chainIdNum }))
  }

  const connect = useCallback(async (walletType?: string): Promise<WalletAccount | null> => {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('No wallet provider found')
    }

    setIsConnecting(true)

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })

      if (accounts.length === 0 || !accounts[0]) {
        throw new Error('No account selected')
      }

      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      const chainIdNum = parseInt(chainId as string, 16)

      const account: WalletAccount = {
        address: accounts[0],
        chainId: chainIdNum,
        chainName: CHAIN_MAP[chainIdNum] || `Chain ${chainIdNum}`,
      }

      setAddress(account.address)
      setChainId(account.chainId)
      saveWallet(account.address, account.chainId)

      return account
    } catch (error: any) {
      console.error('Failed to connect wallet:', error)
      throw error
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    // Manual disconnect only - clear state and localStorage
    setAddress(null)
    setChainId(null)
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem(WALLET_STORAGE_KEY)
    }
  }, [])

  const chainName = chainId ? CHAIN_MAP[chainId] || `Chain ${chainId}` : null

  return {
    connect,
    disconnect,
    address,
    chainId,
    chainName,
    isConnected: Boolean(address),
    isConnecting,
  }
}

// Extend Window interface
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, handler: (...args: any[]) => void) => void
      removeListener: (event: string, handler: (...args: any[]) => void) => void
    }
  }
}


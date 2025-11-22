// Multi-Wallet Connector
// Supports MetaMask, WalletConnect, Rabby, OKX, Coinbase Wallet, etc.

/**
 * Wallet Type
 */
export type WalletType =
  | 'metamask'
  | 'walletconnect'
  | 'coinbase'
  | 'rabby'
  | 'okx'
  | 'trust'
  | 'imtoken'
  | 'tokenpocket'

/**
 * Wallet Account
 */
export interface WalletAccount {
  address: string
  chainId: number
  chainName: string
  walletType: WalletType
}

/**
 * Multi-Wallet Connector
 * Handles connection to various wallet providers
 */
export class WalletConnector {
  /**
   * Detect installed wallets
   */
  detectInstalledWallets(): WalletType[] {
    const installed: WalletType[] = []

    if (typeof window === 'undefined') return installed

    // MetaMask
    if (window.ethereum?.isMetaMask) {
      installed.push('metamask')
    }

    // Coinbase Wallet
    if (window.ethereum?.isCoinbaseWallet) {
      installed.push('coinbase')
    }

    // Rabby
    if (window.ethereum?.isRabby) {
      installed.push('rabby')
    }

    // OKX Wallet
    if (window.ethereum?.isOKExWallet) {
      installed.push('okx')
    }

    // Trust Wallet
    if (window.ethereum?.isTrust) {
      installed.push('trust')
    }

    // WalletConnect (always available)
    installed.push('walletconnect')

    return installed
  }

  /**
   * Connect to MetaMask
   */
  async connectMetaMask(): Promise<WalletAccount | null> {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      const chainName = this.getChainName(parseInt(chainId as string, 16))

      return {
        address: accounts[0],
        chainId: parseInt(chainId as string, 16),
        chainName,
        walletType: 'metamask',
      }
    } catch (error) {
      console.error('Error connecting MetaMask:', error)
      throw error
    }
  }

  /**
   * Connect to WalletConnect
   */
  async connectWalletConnect(): Promise<WalletAccount | null> {
    // WalletConnect integration would go here
    // For now, return null (requires WalletConnect SDK)
    throw new Error('WalletConnect integration pending')
  }

  /**
   * Connect to Coinbase Wallet
   */
  async connectCoinbase(): Promise<WalletAccount | null> {
    if (typeof window === 'undefined' || !window.ethereum?.isCoinbaseWallet) {
      throw new Error('Coinbase Wallet not installed')
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      const chainName = this.getChainName(parseInt(chainId as string, 16))

      return {
        address: accounts[0],
        chainId: parseInt(chainId as string, 16),
        chainName,
        walletType: 'coinbase',
      }
    } catch (error) {
      console.error('Error connecting Coinbase Wallet:', error)
      throw error
    }
  }

  /**
   * Connect to wallet by type
   */
  async connectWallet(walletType: WalletType): Promise<WalletAccount | null> {
    switch (walletType) {
      case 'metamask':
        return this.connectMetaMask()
      case 'coinbase':
        return this.connectCoinbase()
      case 'walletconnect':
        return this.connectWalletConnect()
      default:
        throw new Error(`Wallet type ${walletType} not yet implemented`)
    }
  }

  /**
   * Get chain name from chain ID
   */
  private getChainName(chainId: number): string {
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
}

// Singleton instance
export const walletConnector = new WalletConnector()


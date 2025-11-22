'use client'

// Premium Connect Modal Component
// Ultra premium wallet connection with referral code requirement

import { useState, useEffect } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { useReferral } from '@/hooks/useReferral'
import { InfluencerCard } from './InfluencerCard'
import { Button } from '../ui/Button'
import { walletConnector } from '@/lib/wallets/wallet-connector'
import type { WalletType } from '@/lib/wallets/wallet-connector'

interface ConnectModalProps {
  isOpen: boolean
  onClose: () => void
  onConnected?: () => void
}

const WALLETS: Array<{ type: WalletType; name: string; icon: string }> = [
  { type: 'metamask', name: 'MetaMask', icon: '🦊' },
  { type: 'coinbase', name: 'Coinbase', icon: '🔷' },
  { type: 'trust', name: 'Trust Wallet', icon: '🔐' },
  { type: 'okx', name: 'OKX', icon: '⚡' },
  { type: 'rabby', name: 'Rabby', icon: '🐰' },
  { type: 'walletconnect', name: 'WalletConnect', icon: '🔗' },
]

export function ConnectModal({ isOpen, onClose, onConnected }: ConnectModalProps) {
  const { connect, isConnecting } = useWallet()
  const {
    referralCode,
    setReferralCode,
    influencerData,
    isValidating,
    validationError,
    hasInfluencer,
  } = useReferral()

  const [selectedWallet, setSelectedWallet] = useState<WalletType | null>(null)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedWallet(null)
      setAcceptTerms(false)
      setError(null)
      setConnecting(false)
    }
  }, [isOpen])

  const handleConnect = async () => {
    if (!selectedWallet) {
      setError('Please select a wallet')
      return
    }

    if (!referralCode || referralCode.trim().length === 0) {
      setError('Please enter a referral code')
      return
    }

    if (!acceptTerms) {
      setError('Please accept the terms')
      return
    }

    setConnecting(true)
    setError(null)

    try {
      // Connect wallet
      const account = await connect(selectedWallet)

      if (!account || !account.address) {
        throw new Error('Failed to connect wallet')
      }

      // Attach referral code
      try {
        const response = await fetch('/api/referral/attach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            walletAddress: account.address,
            referralCode: referralCode.trim(),
          }),
        })

        const data = await response.json()

        if (!response.ok || !data.success) {
          console.error('Failed to attach referral:', data.error)
          // Continue anyway - wallet is connected
        }
      } catch (err) {
        console.error('Failed to attach referral:', err)
        // Continue anyway - wallet is connected
      }

      // Success
      onConnected?.()
      onClose()
    } catch (err: any) {
      console.error('Failed to connect wallet:', err)
      setError(err.message || 'Failed to connect wallet')
    } finally {
      setConnecting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="modal-premium relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="border-b border-border-subtle p-6">
          <h2 className="mb-1 text-2xl font-extrabold text-text-primary">NONEX Premium Connect</h2>
          <p className="text-sm text-text-muted">Choose Wallet & Referral Code</p>
        </div>

        {/* Content */}
        <div className="max-h-[calc(100vh-200px)] space-y-6 overflow-y-auto p-6">
          {/* Popular Wallets */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Popular Wallets
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {WALLETS.map((wallet) => {
                const isSelected = selectedWallet === wallet.type
                const isInstalled = walletConnector
                  .detectInstalledWallets()
                  .includes(wallet.type)

                return (
                  <button
                    key={wallet.type}
                    onClick={() => setSelectedWallet(wallet.type)}
                    disabled={connecting}
                    className={`group relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
                      isSelected
                        ? 'border-accent-primary bg-accent-soft/20 shadow-glow'
                        : 'border-border-subtle bg-bg-surfaceSoft hover:border-border-medium'
                    } ${connecting ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                  >
                    <span className="text-2xl">{wallet.icon}</span>
                    <span className="text-xs font-medium text-text-secondary">{wallet.name}</span>
                    {!isInstalled && wallet.type !== 'walletconnect' && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-text-muted"></span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Referral Code Input */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-text-secondary">
              Referral Code <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              placeholder="Enter referral code"
              disabled={connecting || isValidating}
              className="w-full rounded-lg border border-border-subtle bg-bg-surfaceSoft px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/20 disabled:opacity-50"
            />
            {isValidating && (
              <p className="mt-1 text-xs text-text-muted">Validating...</p>
            )}
            {validationError && (
              <p className="mt-1 text-xs text-danger">{validationError}</p>
            )}
            {referralCode && !validationError && !isValidating && !hasInfluencer && (
              <p className="mt-1 text-xs text-text-muted">Valid referral code</p>
            )}
          </div>

          {/* Influencer Card */}
          {hasInfluencer && influencerData && (
            <InfluencerCard influencer={influencerData} />
          )}

          {/* Terms Checkboxes */}
          <div className="space-y-2 rounded-lg border border-border-subtle bg-bg-surfaceSoft/50 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                disabled={connecting}
                className="mt-0.5 h-4 w-4 cursor-pointer rounded border-border-subtle bg-bg-surfaceSoft text-accent-primary focus:ring-2 focus:ring-accent-primary/20 disabled:opacity-50"
              />
              <span className="text-xs leading-relaxed text-text-secondary">
                I accept linking the referral code to my wallet address
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                disabled={connecting}
                className="mt-0.5 h-4 w-4 cursor-pointer rounded border-border-subtle bg-bg-surfaceSoft text-accent-primary focus:ring-2 focus:ring-accent-primary/20 disabled:opacity-50"
              />
              <span className="text-xs leading-relaxed text-text-secondary">
                NONEX never holds funds. All operations are non-custodial.
              </span>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg border border-danger/30 bg-danger-soft/10 p-3">
              <p className="text-sm text-danger">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border-subtle p-6">
          <Button
            variant="primary"
            size="lg"
            onClick={handleConnect}
            disabled={
              !selectedWallet ||
              !referralCode ||
              !acceptTerms ||
              connecting ||
              isValidating ||
              Boolean(validationError)
            }
            isLoading={connecting || isConnecting}
            className="w-full"
          >
            {connecting || isConnecting ? 'Connecting...' : 'Connect & Continue'}
          </Button>
        </div>
      </div>
    </div>
  )
}


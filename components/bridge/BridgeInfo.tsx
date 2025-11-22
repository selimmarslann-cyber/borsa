'use client'

// Bridge Info Component
// Displays disclaimer and information about non-custodial bridging

import { Card } from '@/components/ui/Card'

export function BridgeInfo() {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Multi-Chain Bridge</h2>
      <p className="text-sm text-text-muted">
        Non-custodial bridge powered by Socket, Stargate, Axelar, and other audited bridge protocols.
      </p>
      
      <Card variant="surfaceSoft" className="border border-warning/30 bg-warning/10 p-4">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-warning" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold text-warning mb-1">Bridge Risk Disclaimer</p>
            <p className="text-xs text-text-muted leading-relaxed">
              Cross-chain bridging carries protocol risk. We only route via external audited bridges (Stargate, Axelar, etc.).
              Funds never touch our custody. All transactions are executed directly from your wallet to bridge protocols.
            </p>
          </div>
        </div>
      </Card>

      <div className="text-xs text-text-muted">
        <p>• Your funds stay in your wallet until you approve the transaction</p>
        <p>• Bridge executes directly on audited protocols (Stargate, LayerZero, etc.)</p>
        <p>• We never hold or control your funds</p>
      </div>
    </div>
  )
}


'use client'

// Chains View Component
// Chain filter view with horizontal scrollable chips and token table

import { Card } from '@/components/ui/Card'

interface ChainsViewProps {
  selectedChainId: number | 'all'
  onSelectChainId: (chainId: number | 'all') => void
}

const CHAINS = [
  { id: 'all' as const, label: 'All Chains', chainId: 'all' },
  { id: 1, label: 'ETH', chainId: 1 },
  { id: 56, label: 'BSC', chainId: 56 },
  { id: 42161, label: 'ARB', chainId: 42161 },
  { id: 324, label: 'zkSync', chainId: 324 },
  { id: 8453, label: 'Base', chainId: 8453 },
  { id: 137, label: 'Polygon', chainId: 137 },
  { id: 10, label: 'OP', chainId: 10 },
  { id: 43114, label: 'AVAX', chainId: 43114 },
  { id: 250, label: 'FTM', chainId: 250 },
  { id: 100, label: 'Gnosis', chainId: 100 },
  { id: 1284, label: 'Moonbeam', chainId: 1284 },
  { id: 42220, label: 'Celo', chainId: 42220 },
  { id: 1285, label: 'Moonriver', chainId: 1285 },
]

export function ChainsView({ selectedChainId, onSelectChainId }: ChainsViewProps) {
  return (
    <div className="space-y-6">
      {/* Chain Chips */}
      <div className="overflow-x-auto scrollbar-thin pb-2">
        <div className="flex gap-2">
          {CHAINS.map((chain) => {
            const isSelected =
              selectedChainId === 'all' ? chain.id === 'all' : chain.id === selectedChainId

            return (
              <button
                key={chain.id}
                onClick={() => onSelectChainId(chain.id)}
                className={`flex-shrink-0 rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? 'border-accent-primary bg-accent-soft/20 text-accent-primary'
                    : 'border-border-subtle bg-bg-surfaceSoft text-text-muted hover:border-border-medium hover:text-text-primary'
                }`}
              >
                {chain.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Chain Tokens Table (placeholder) */}
      <Card variant="surface" className="overflow-hidden border-border-subtle">
        <div className="p-8 text-center text-text-muted">
          <p className="text-sm">
            {selectedChainId === 'all'
              ? 'Select a chain to view tokens'
              : `Chain ${selectedChainId} tokens will be displayed here`}
          </p>
          <p className="mt-2 text-xs">Coming soon...</p>
        </div>
      </Card>
    </div>
  )
}


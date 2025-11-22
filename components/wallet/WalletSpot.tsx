'use client'

// Wallet Spot Component
// Shows on-chain token balances

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import type { TokenBalance } from '@/types/wallet'
import type { ChainId } from '@/types/chain'

// Mock data - in production, fetch from on-chain
const mockBalances: TokenBalance[] = [
  { symbol: 'USDT', amount: 5230.12, usdValue: 5230.12, chain: 'Ethereum', logoUrl: undefined },
  { symbol: 'ETH', amount: 1.24, usdValue: 4200.0, chain: 'Arbitrum', logoUrl: undefined },
  { symbol: 'ARB', amount: 1520, usdValue: 800.0, chain: 'Arbitrum', logoUrl: undefined },
  { symbol: 'USDC', amount: 1200.0, usdValue: 1200.0, chain: 'Ethereum', logoUrl: undefined },
  { symbol: 'BTC', amount: 0.025, usdValue: 2000.0, chain: 'Ethereum', logoUrl: undefined },
]

const chains: Array<{ id: ChainId | 'all'; label: string }> = [
  { id: 'all', label: 'Tüm Ağlar' },
  { id: 'ethereum', label: 'Ethereum' },
  { id: 'arbitrum', label: 'Arbitrum' },
  { id: 'bsc', label: 'BSC' },
  { id: 'zksync-era', label: 'zkSync' },
  { id: 'base', label: 'Base' },
  { id: 'optimism', label: 'Optimism' },
]

export function WalletSpot() {
  const [selectedChain, setSelectedChain] = useState<ChainId | 'all'>('all')
  const [balances] = useState<TokenBalance[]>(mockBalances)

  const filteredBalances =
    selectedChain === 'all'
      ? balances
      : balances.filter((b) => {
          const chainMap: Record<string, string> = {
            Ethereum: 'ethereum',
            Arbitrum: 'arbitrum',
            BSC: 'bsc',
            zkSync: 'zksync-era',
            Base: 'base',
            Optimism: 'optimism',
          }
          return chainMap[b.chain] === selectedChain || b.chain.toLowerCase() === selectedChain
        })

  const totalValue = filteredBalances.reduce((sum, b) => sum + b.usdValue, 0)

  return (
    <div className="space-y-6">
      {/* Chain Filter */}
      <div className="flex flex-wrap gap-2">
        {chains.map((chain) => (
          <button
            key={chain.id}
            onClick={() => setSelectedChain(chain.id)}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
              selectedChain === chain.id
                ? 'border-accent-primary bg-accent-soft/20 text-accent-primary'
                : 'border-border-medium bg-bg-surface text-text-muted hover:border-border-accent hover:text-text-primary'
            }`}
          >
            {chain.label}
          </button>
        ))}
      </div>

      {/* Portfolio Table */}
      <Card variant="surface" className="overflow-hidden border-border-medium">
        <div className="border-b border-border-medium bg-bg-surfaceSoft/50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Portföy</h2>
            <div className="text-sm text-text-muted">
              Toplam: <span className="font-semibold text-text-primary">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full">
            <thead className="border-b border-border-medium bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-bold text-text-muted uppercase tracking-wider">
                  Token
                </th>
                <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                  Miktar
                </th>
                <th className="px-5 py-4 text-right text-xs font-bold text-text-muted uppercase tracking-wider">
                  Değer (USD)
                </th>
                <th className="px-5 py-4 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                  Ağ
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBalances.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-text-muted">
                    Bu ağda varlık bulunamadı
                  </td>
                </tr>
              ) : (
                filteredBalances.map((balance) => (
                  <tr
                    key={`${balance.symbol}-${balance.chain}`}
                    className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border-medium bg-bg-surfaceSoft font-bold text-accent-primary">
                          {balance.symbol.substring(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-text-primary">{balance.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-sm font-medium text-text-primary">
                      {balance.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 8,
                      })}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-text-primary">
                      ${balance.usdValue.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-border-medium bg-bg-surfaceSoft px-2.5 py-1 text-xs font-medium text-text-muted">
                        <div className="h-1.5 w-1.5 rounded-full bg-accent-primary"></div>
                        {balance.chain}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}


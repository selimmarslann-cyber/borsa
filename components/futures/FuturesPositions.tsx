'use client'

// Futures Positions Component
// Shows user's open positions from perp providers

import { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { LiquidationBar } from './LiquidationBar'
import { FuturesPnLChart } from './FuturesPnLChart'
import { FundingCountdown } from './FundingCountdown'
import type { ChainId } from '@/types/chain'
import type { UserPosition } from '@/types/perps'

interface FuturesPositionsProps {
  chain: ChainId
  walletAddress?: string
}

export function FuturesPositions({ chain, walletAddress }: FuturesPositionsProps) {
  const [positions, setPositions] = useState<UserPosition[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (walletAddress) {
      fetchPositions()
      const interval = setInterval(fetchPositions, 10000) // Refresh every 10s
      return () => clearInterval(interval)
    }
  }, [chain, walletAddress])

  const fetchPositions = async () => {
    if (!walletAddress) return

    setLoading(true)
    try {
      const res = await fetch(`/api/perps/positions?chain=${chain}&wallet=${walletAddress}`)
      const data = await res.json()
      setPositions(data.positions || [])
    } catch (error) {
      console.error('Error fetching positions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClosePosition = async (position: UserPosition) => {
    if (!walletAddress) return

    if (!confirm(`Close ${position.side} position ${position.symbol}?`)) {
      return
    }

    try {
      const response = await fetch('/api/perps/close-position', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chain: position.chain,
          symbol: position.symbol,
          positionId: position.id,
          provider: position.provider,
          walletAddress,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to build transaction')
      }

      // Send transaction via wallet
      if (window.ethereum) {
        try {
          const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
              from: walletAddress,
              to: data.txData.to,
              value: data.txData.value,
              data: data.txData.data,
              gas: data.txData.gasLimit,
            }],
          })

          alert(`Close transaction sent: ${txHash}`)
          fetchPositions() // Refresh
        } catch (err: any) {
          alert(`Transaction failed: ${err.message}`)
        }
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    }
  }

  if (!walletAddress) {
    return (
      <div className="p-4 text-center text-text-muted">
        Connect wallet to view positions
      </div>
    )
  }

  if (loading) {
    return <div className="p-4 text-center text-text-muted">Loading positions...</div>
  }

  if (positions.length === 0) {
    return (
      <div className="p-4 text-center text-text-muted">
        No open positions
      </div>
    )
  }

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full text-sm">
        <thead className="border-b border-border-subtle">
          <tr>
            <th className="text-left p-2 text-text-muted text-xs">Market</th>
            <th className="text-left p-2 text-text-muted text-xs">Side</th>
            <th className="text-right p-2 text-text-muted text-xs">Size</th>
            <th className="text-right p-2 text-text-muted text-xs">Entry</th>
            <th className="text-right p-2 text-text-muted text-xs">Mark</th>
            <th className="text-right p-2 text-text-muted text-xs">Liq</th>
            <th className="text-right p-2 text-text-muted text-xs">PnL</th>
            <th className="text-right p-2 text-text-muted text-xs">Action</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((position) => (
            <>
              <tr
                key={position.id}
                className="border-b border-border-subtle hover:bg-bg-surfaceSoft"
              >
                <td className="p-2 font-medium">{position.symbol}</td>
                <td className="p-2">
                  <span
                    className={
                      position.side === 'long'
                        ? 'text-accent-primary'
                        : 'text-danger'
                    }
                  >
                    {position.side.toUpperCase()}
                  </span>
                </td>
                <td className="p-2 text-right">{position.size.toFixed(4)}</td>
                <td className="p-2 text-right">{position.entryPrice.toFixed(2)}</td>
                <td className="p-2 text-right">{position.markPrice.toFixed(2)}</td>
                <td className="p-2 text-right text-text-muted">
                  {position.liquidationPrice.toFixed(2)}
                </td>
                <td
                  className={`p-2 text-right ${
                    position.unrealizedPnL >= 0
                      ? 'text-accent-primary'
                      : 'text-danger'
                  }`}
                >
                  {position.unrealizedPnL >= 0 ? '+' : ''}
                  {position.unrealizedPnL.toFixed(2)}
                </td>
                <td className="p-2 text-right">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleClosePosition(position)}
                  >
                    Close
                  </Button>
                </td>
              </tr>
              {/* Position Details Row */}
              <tr key={`${position.id}-details`} className="border-b border-border-subtle bg-bg-surfaceSoft">
                <td colSpan={8} className="p-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* PnL Chart */}
                    <div>
                      <h4 className="mb-2 text-xs font-medium text-text-muted">PnL Over Time</h4>
                      <FuturesPnLChart position={position} height={150} />
                    </div>
                    
                    {/* Liquidation Bar & Funding */}
                    <div className="space-y-4">
                      <LiquidationBar position={position} />
                      {/* Funding countdown would go here if funding rate available */}
                    </div>
                  </div>
                </td>
              </tr>
            </>
          ))}
        </tbody>
      </table>
    </div>
  )
}


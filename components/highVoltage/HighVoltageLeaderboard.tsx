// High Voltage Leaderboard Tab
// Top traders by ROI and volume

'use client'

import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useHighVoltageLeaderboard } from '@/hooks/useHighVoltageLeaderboard'

export function HighVoltageLeaderboard() {
  // Fetch leaderboard from API
  const { traders, isLoading } = useHighVoltageLeaderboard()
  return (
    <div className="space-y-6">
      <Card variant="surface" className="overflow-hidden">
        <div className="p-4 border-b border-border-medium">
          <h3 className="text-lg font-bold text-text-primary">Top Traders Leaderboard</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-bg-surfaceSoft/50">
              <tr>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Rank</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-text-muted uppercase">Trader</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">ROI 24h</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">ROI 7d</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Volume</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-text-muted uppercase">Hit Rate %</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-text-muted uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && traders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : traders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    No leaderboard data available
                  </td>
                </tr>
              ) : (
                traders.map((entry) => (
                <tr key={entry.rank} className="border-b border-border-subtle hover:bg-bg-surfaceSoft/50 transition-all">
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center">
                      {entry.rank <= 3 ? (
                        <span className="text-2xl">
                          {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                        </span>
                      ) : (
                        <span className="font-bold text-text-primary">#{entry.rank}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-bold text-sm text-text-primary">{entry.traderName}</div>
                      <div className="text-xs text-text-muted font-mono">{entry.walletAddress}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className={`font-bold text-sm ${entry.roi24h >= 0 ? 'text-success' : 'text-danger'}`}>
                      {entry.roi24h >= 0 ? '+' : ''}{entry.roi24h.toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className={`font-bold text-sm ${entry.roi7d >= 0 ? 'text-success' : 'text-danger'}`}>
                      {entry.roi7d >= 0 ? '+' : ''}{entry.roi7d.toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="font-medium text-sm text-text-primary">
                      ${(entry.volume24h / 1000000).toFixed(2)}M
                    </div>
                    <div className="text-xs text-text-muted">{entry.trades24h} trades</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="font-bold text-sm text-text-primary">
                      {entry.hitRate.toFixed(1)}%
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        // View profile placeholder
                        console.log('View profile:', entry.walletAddress)
                      }}
                      className="text-xs"
                    >
                      View Profile
                    </Button>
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


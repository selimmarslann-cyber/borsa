// Binance-style Trade Layout - 3 column professional trading interface skeleton
// Main layout wrapper for the trade page

import React from 'react'

interface TradeLayoutProps {
  leftPanel: React.ReactNode  // Market list (~18%)
  centerPanel: React.ReactNode // Chart + user tabs (~47%)
  rightPanel: React.ReactNode  // Order form + orderbook + trades (~35%)
}

export function TradeLayout({ leftPanel, centerPanel, rightPanel }: TradeLayoutProps) {
  return (
    <div className="flex h-screen w-screen bg-bg-main overflow-hidden">
      {/* Left Column - Market List (~18% width) */}
      <div className="w-[18%] border-r border-border-subtle flex flex-col bg-bg-surface">
        {leftPanel}
      </div>

      {/* Center Column - Chart + User Tabs (~47% width) */}
      <div className="flex-1 flex flex-col p-4 gap-4 overflow-hidden" style={{ width: '47%' }}>
        {centerPanel}
      </div>

      {/* Right Column - Order Form + Orderbook + Trades (~35% width) */}
      <div className="w-[35%] border-l border-border-subtle flex flex-col p-4 gap-4 overflow-hidden bg-bg-surface">
        {rightPanel}
      </div>
    </div>
  )
}


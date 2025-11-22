// User tabs component (Open Orders, Order History, Trade History)
// Binance-style tab bar for user-specific data

import React from 'react'
import { Tabs, Tab } from '@/components/ui/Tabs'

type UserTabType = 'open-orders' | 'order-history' | 'trade-history'

interface UserTabsProps {
  activeTab: UserTabType
  onChange: (tab: UserTabType) => void
  children: React.ReactNode
}

export function UserTabs({ activeTab, onChange, children }: UserTabsProps) {
  return (
    <div className="bg-bg-surface rounded-lg overflow-hidden border border-border-subtle">
      {/* Tab Bar */}
      <div className="px-4 pt-4">
        <Tabs activeTab={activeTab} onChange={onChange}>
          <Tab value="open-orders" label="Open Orders" />
          <Tab value="order-history" label="Order History" />
          <Tab value="trade-history" label="Trade History" />
        </Tabs>
      </div>

      {/* Tab Content */}
      <div className="min-h-[200px]">
        {children}
      </div>
    </div>
  )
}


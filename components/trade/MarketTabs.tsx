// Market list tabs component (Gainers, Losers, 24h Volume, All)
// Already exists as part of MarketList, but extracted for clarity

import { Tabs, Tab } from '@/components/ui/Tabs'

type MarketTabType = 'gainers' | 'losers' | 'volume' | 'all'

interface MarketTabsProps {
  activeTab: MarketTabType
  onChange: (tab: MarketTabType) => void
}

export function MarketTabs({ activeTab, onChange }: MarketTabsProps) {
  return (
    <Tabs activeTab={activeTab} onChange={onChange}>
      <Tab value="gainers" label="Gainers" />
      <Tab value="losers" label="Losers" />
      <Tab value="volume" label="24h Vol" />
      <Tab value="all" label="All" />
    </Tabs>
  )
}


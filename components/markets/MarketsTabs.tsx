'use client'

// Markets Tabs Component
// Top navigation bar for Markets page: All Projects | Chains | HOT

interface MarketsTabsProps {
  activeTab: 'all' | 'chains' | 'hot'
  onTabChange: (tab: 'all' | 'chains' | 'hot') => void
}

export function MarketsTabs({ activeTab, onTabChange }: MarketsTabsProps) {
  const tabs = [
    { id: 'all' as const, label: 'All Projects' },
    { id: 'chains' as const, label: 'Chains' },
    { id: 'hot' as const, label: '🔥 HOT' },
  ]

  return (
    <div className="border-b border-border-medium bg-bg-surfaceSoft/30">
      <div className="flex gap-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative px-6 py-3 text-sm font-semibold transition-all duration-200 group ${
                isActive
                  ? 'text-accent-primary'
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-surfaceSoft/50'
              }`}
            >
              {tab.label}
              
              {/* Active indicator */}
              {isActive && (
                <>
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary to-transparent rounded-full"></span>
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary opacity-50 blur-sm"></span>
                </>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}


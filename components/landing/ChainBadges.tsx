'use client'

// Chain Badges Component
// Multi-chain support showcase

interface Chain {
  name: string
  id: string
  logo?: string
  color: string
}

export function ChainBadges() {
  const chains: Chain[] = [
    { name: 'Ethereum', id: 'ethereum', color: '#627EEA' },
    { name: 'BSC', id: 'bsc', color: '#F3BA2F' },
    { name: 'Arbitrum', id: 'arbitrum', color: '#28A0F0' },
    { name: 'zkSync', id: 'zksync', color: '#8C8DFC' },
    { name: 'Base', id: 'base', color: '#0052FF' },
    { name: 'Optimism', id: 'optimism', color: '#FF0420' },
    { name: 'Polygon', id: 'polygon', color: '#8247E5' },
  ]

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
      {chains.map((chain) => (
        <div
          key={chain.id}
          className="group relative flex items-center gap-2 px-4 py-2.5 rounded-full border border-border-subtle bg-bg-surface/50 backdrop-blur-sm transition-all duration-300 hover:border-accent-primary/40 hover:bg-bg-surfaceSoft hover:scale-105"
          style={{
            borderColor: `${chain.color}40`,
          }}
        >
          {/* Chain color indicator */}
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: chain.color }}
          ></div>
          <span className="text-sm font-semibold text-text-secondary group-hover:text-text-primary transition-colors">
            {chain.name}
          </span>
          
          {/* Hover glow effect */}
          <div
            className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-300"
            style={{ backgroundColor: chain.color }}
          ></div>
        </div>
      ))}
    </div>
  )
}


'use client'

// Stats Section Component
// Real-time platform statistics

interface Stat {
  label: string
  value: string
  change?: string
  trend?: 'up' | 'down' | 'neutral'
}

export function StatsSection() {
  const stats: Stat[] = [
    { label: 'Total Volume', value: '$2.4B', change: '+12.5%', trend: 'up' },
    { label: 'Active Chains', value: '7', change: '', trend: 'neutral' },
    { label: 'Total Pairs', value: '1,234', change: '+23', trend: 'up' },
    { label: '24h Users', value: '12.5K', change: '+8.2%', trend: 'up' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="group relative overflow-hidden rounded-xl border border-border-subtle bg-gradient-to-br from-bg-surface to-bg-surfaceSoft p-6 backdrop-blur-sm transition-all duration-300 hover:border-accent-primary/40 hover:shadow-glow"
        >
          {/* Animated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/0 via-accent-primary/0 to-accent-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative">
            <div className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
              {stat.label}
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-2xl md:text-3xl font-extrabold text-text-primary">
                {stat.value}
              </div>
              {stat.change && (
                <div
                  className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                    stat.trend === 'up'
                      ? 'text-success bg-success-soft'
                      : stat.trend === 'down'
                      ? 'text-danger bg-danger-soft'
                      : 'text-text-muted bg-bg-surfaceSoft'
                  }`}
                >
                  {stat.change}
                </div>
              )}
            </div>
          </div>
          
          {/* Decorative corner accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-accent-primary/5 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </div>
      ))}
    </div>
  )
}


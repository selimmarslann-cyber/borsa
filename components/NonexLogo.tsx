'use client'

// Nonex Logo Component
// Premium logo design with custom typography and advanced effects

interface NonexLogoProps {
  variant?: 'full' | 'icon' | 'text'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  showBadge?: boolean
}

export function NonexLogo({ variant = 'full', size = 'md', className = '', showBadge = true }: NonexLogoProps) {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  }

  const textSizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-6xl',
  }

  const LogoIcon = () => (
    <div className="relative">
      {/* Enhanced glow effect */}
      <div className="absolute inset-0 bg-accent-primary/30 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse"></div>
      <div className="absolute inset-0 bg-accent-primary/20 blur-xl rounded-full opacity-50"></div>
      
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${sizeClasses[size]} relative z-10 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3`}
      >
        {/* N Letter - Enhanced Stylized */}
        <path
          d="M12 36V12L20 24L20 12V36"
          stroke="url(#gradientPrimary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[draw_0.8s_ease-in-out] drop-shadow-[0_0_8px_rgba(0,217,255,0.6)]"
        />
        <path
          d="M20 12L36 36"
          stroke="url(#gradientPrimary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[draw_0.8s_ease-in-out_0.2s_both] drop-shadow-[0_0_8px_rgba(0,217,255,0.6)]"
        />
        <path
          d="M36 36V12"
          stroke="url(#gradientPrimary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[draw_0.8s_ease-in-out_0.4s_both] drop-shadow-[0_0_8px_rgba(0,217,255,0.6)]"
        />
        
        {/* Enhanced decorative elements */}
        <circle cx="24" cy="24" r="18" stroke="url(#gradientAccent)" strokeWidth="1.5" opacity="0.3" className="animate-pulse" />
        <circle cx="24" cy="24" r="22" stroke="url(#gradientAccent)" strokeWidth="1" opacity="0.15" />
        
        {/* Animated particles */}
        <circle cx="12" cy="12" r="1.5" fill="#00D9FF" opacity="0.6" className="animate-ping" style={{ animationDelay: '0s', animationDuration: '2s' }} />
        <circle cx="36" cy="36" r="1.5" fill="#0088FF" opacity="0.6" className="animate-ping" style={{ animationDelay: '1s', animationDuration: '2s' }} />
        
        {/* Gradient definitions */}
        <defs>
          <linearGradient id="gradientPrimary" x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="1" />
            <stop offset="50%" stopColor="#0088FF" stopOpacity="1" />
            <stop offset="100%" stopColor="#0066FF" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="gradientAccent" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0088FF" stopOpacity="0.2" />
          </linearGradient>
          {/* Glow filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      </svg>
    </div>
  )

  const LogoText = () => (
    <span
      className={`
        font-black tracking-tight
        ${textSizeClasses[size]}
        bg-gradient-to-r from-accent-primary via-accent-primary to-accent-hover
        bg-clip-text text-transparent
        relative
        ${className}
        drop-shadow-[0_0_20px_rgba(0,217,255,0.4)]
      `}
      style={{
        fontFamily: "'Inter', system-ui, sans-serif",
        letterSpacing: size === 'xl' ? '-0.04em' : '-0.02em',
        fontWeight: 900,
        textShadow: '0 0 60px rgba(0, 217, 255, 0.5), 0 0 100px rgba(0, 136, 255, 0.3)',
      }}
    >
      NONEX
      {/* Enhanced glow effect layers */}
      <span
        className="absolute inset-0 blur-md opacity-60"
        style={{
          background: 'linear-gradient(135deg, #00D9FF 0%, #0088FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
        aria-hidden="true"
      >
        NONEX
      </span>
      <span
        className="absolute inset-0 blur-xl opacity-30"
        style={{
          background: 'linear-gradient(135deg, #00D9FF 0%, #0088FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
        aria-hidden="true"
      >
        NONEX
      </span>
    </span>
  )

  if (variant === 'icon') {
    return (
      <div className="group relative inline-block">
        <LogoIcon />
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <div className="relative inline-block">
        <LogoText />
      </div>
    )
  }

  // Full logo: icon + text
  return (
    <div className={`group flex items-center gap-3 ${className}`}>
      <div className="relative flex-shrink-0">
        <LogoIcon />
      </div>
      <LogoText />
      {/* Premium badge */}
      {showBadge && (
        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-gradient-to-r from-accent-primary/20 to-accent-primary/10 border border-accent-primary/40 text-[10px] font-bold text-accent-primary uppercase tracking-widest shadow-glow backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-primary mr-1.5 animate-pulse"></span>
          Pro
        </span>
      )}
    </div>
  )
}



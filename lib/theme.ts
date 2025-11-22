// Binance-style theme tokens - TypeScript reference
// This file provides type-safe access to theme tokens

export const theme = {
  colors: {
    bg: {
      main: '#020617',
      surface: '#050814',
      surfaceSoft: '#0B1020',
    },
    border: {
      subtle: '#1F2937',
    },
    text: {
      primary: '#F9FAFB',
      muted: '#9CA3AF',
    },
    accent: {
      primary: '#22C55E',
      soft: 'rgba(34, 197, 94, 0.16)',
    },
    danger: {
      primary: '#EF4444',
      soft: 'rgba(239, 68, 68, 0.12)',
    },
  },
  spacing: {
    // 4px base unit - Binance spacing scale
    xs: '4px',
    sm: '8px',
    md: '12px',
    base: '16px',
    lg: '20px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '40px',
    '4xl': '48px',
    '5xl': '64px',
    '6xl': '80px',
    '7xl': '96px',
  },
  borderRadius: {
    card: '8px',
    pill: '9999px',
  },
  transitions: {
    default: '150ms',
    slow: '200ms',
  },
} as const

export type Theme = typeof theme


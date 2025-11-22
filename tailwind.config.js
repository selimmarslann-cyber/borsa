/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Premium dark theme with unique identity
        bg: {
          main: '#0A0E27', // Rich dark blue-black base
          surface: '#131829', // Elevated surfaces with blue tint
          surfaceSoft: '#1A1F35', // Softer elevated surfaces
          elevated: '#24293D', // Highest elevation
        },
        border: {
          subtle: '#252A3F', // Subtle borders with blue tint
          medium: '#2D3448', // Medium borders
          accent: '#3B4458', // Accent borders
        },
        text: {
          primary: '#FFFFFF', // Pure white for emphasis
          secondary: '#E2E8F0', // Soft white for body
          muted: '#9CA3AF', // Muted text with blue-gray (improved contrast - WCAG AA compliant)
          disabled: '#5A6278', // Disabled text
        },
        accent: {
          primary: '#00D9FF', // Bright cyan-blue (unique brand color)
          hover: '#00B8D9', // Darker on hover
          soft: 'rgba(0, 217, 255, 0.12)', // Soft accent backgrounds
          glow: 'rgba(0, 217, 255, 0.4)', // Glow effects
        },
        success: {
          DEFAULT: '#00E676', // Bright green for gains
          dark: '#00B862', // Darker green
          soft: 'rgba(0, 230, 118, 0.12)',
        },
        danger: {
          DEFAULT: '#FF5252', // Bright red for losses
          dark: '#E53935', // Darker red
          soft: 'rgba(255, 82, 82, 0.12)',
        },
        warning: {
          DEFAULT: '#FFB800', // Amber for warnings
          soft: 'rgba(255, 184, 0, 0.12)',
        },
        gradient: {
          primary: 'linear-gradient(135deg, #00D9FF 0%, #0088FF 100%)',
          surface: 'linear-gradient(180deg, #131829 0%, #0A0E27 100%)',
        },
      },
      spacing: {
        // Binance-style spacing scale (4px base unit)
        // 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96
      },
      borderRadius: {
        // Premium rounded corners
        card: '12px', // Softer, more modern
        pill: '9999px',
        button: '8px', // Buttons slightly less rounded
      },
      boxShadow: {
        // Professional shadows with depth
        'elevated': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 20px rgba(0, 217, 255, 0.3)',
        'glow-lg': '0 0 30px rgba(0, 217, 255, 0.4)',
        'glow-xl': '0 0 40px rgba(0, 217, 255, 0.5)',
        'glow-success': '0 0 20px rgba(0, 230, 118, 0.3)',
        'glow-danger': '0 0 20px rgba(255, 82, 82, 0.3)',
        'inner-lg': 'inset 0 2px 8px rgba(0, 0, 0, 0.3)',
      },
      transitionDuration: {
        // Smooth, professional transitions
        '150': '150ms',
        '200': '200ms',
        '250': '250ms',
        '300': '300ms',
      },
      backdropBlur: {
        // Modern glassmorphism effects
        'xs': '2px',
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'Fira Sans',
          'Droid Sans',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      animation: {
        'draw': 'draw 0.8s ease-in-out forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in': 'fade-in 0.8s ease-out forwards',
      },
      keyframes: {
        draw: {
          '0%': { strokeDasharray: '1000', strokeDashoffset: '1000' },
          '100%': { strokeDasharray: '1000', strokeDashoffset: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}


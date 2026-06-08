import type { Config } from 'tailwindcss'
import animatePlugin from 'tailwindcss-animate'

const config: Config = {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Yamaha Blue system
        yamaha: {
          50:  '#e6eef8',
          100: '#ccddf1',
          200: '#99bbe3',
          300: '#6699d5',
          400: '#3377c7',
          500: '#0055b9',
          600: '#0044a0',
          700: '#003380',
          800: '#003087',
          900: '#001a4d',
        },
        // Glass surface system
        glass: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          hover:   'rgba(255,255,255,0.09)',
          active:  'rgba(255,255,255,0.12)',
          border:  'rgba(255,255,255,0.10)',
          strong:  'rgba(255,255,255,0.15)',
        },
        // Status
        status: {
          overdue:   '#FF3B30',
          'overdue-bg': 'rgba(255,59,48,0.15)',
          dueSoon:   '#FF9500',
          'dueSoon-bg': 'rgba(255,149,0,0.15)',
          healthy:   '#30D158',
          'healthy-bg': 'rgba(48,209,88,0.15)',
        },
        // Base
        surface: {
          DEFAULT: '#0a0a0a',
          '1': '#111111',
          '2': '#1a1a1a',
          '3': '#222222',
        },
      },
      fontFamily: {
        display: ['"SF Pro Display"', '"Helvetica Neue"', 'system-ui', 'sans-serif'],
        body:    ['"SF Pro Text"',    '"Helvetica Neue"', 'system-ui', 'sans-serif'],
        mono:    ['"SF Mono"', 'ui-monospace', 'monospace'],
      },
      backdropBlur: {
        xs:  '4px',
        sm:  '8px',
        md:  '16px',
        lg:  '24px',
        xl:  '40px',
        '2xl': '64px',
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
        '4xl': '36px',
      },
      boxShadow: {
        glass:   '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glass-lg': '0 16px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glass-sm': '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
        'yamaha':  '0 0 24px rgba(0,102,204,0.4)',
        'overdue': '0 0 20px rgba(255,59,48,0.3)',
        'dueSoon': '0 0 20px rgba(255,149,0,0.3)',
        'healthy': '0 0 20px rgba(48,209,88,0.3)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in':    'fade-in 0.3s ease-out forwards',
        'fade-in-up': 'fade-in-up 0.4s ease-out forwards',
        'scale-in':   'scale-in 0.2s ease-out forwards',
        'pulse-ring':  'pulse-ring 1.5s ease-out infinite',
        'shimmer':    'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [animatePlugin],
}

export default config

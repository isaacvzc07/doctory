export default {
  content: ["./index.html","./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Professional Medical Color Palette (Doctoralia-inspired Blue)
        primary: {
          50: '#EFF6FF',   // Very light blue
          100: '#DBEAFE',  // Light blue
          200: '#BFDBFE',  // Soft blue
          300: '#93C5FD',  // Sky blue
          400: '#60A5FA',  // Medium blue
          500: '#1B64F2',  // Main brand blue (Doctoralia-style)
          600: '#1D4ED8',  // Darker blue
          700: '#1E40AF',  // Deep blue
          800: '#1E3A8A',  // Navy blue
          900: '#172554',  // Darkest blue
        },
        // Semantic surface colors (Shopify-inspired)
        surface: {
          DEFAULT: '#FFFFFF',
          elevated: '#FAFAFA',
          sunken: '#F5F5F5',
          overlay: 'rgba(0, 0, 0, 0.5)',
          'overlay-light': 'rgba(0, 0, 0, 0.3)',
        },
        // Semantic border colors
        border: {
          DEFAULT: '#E5E5E5',
          light: '#F5F5F5',
          focus: '#6366F1',
          hover: '#D4D4D4',
        },
        secondary: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B', // Professional gray
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        accent: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9', // Medical blue accent
          600: '#0284C7',
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
        },
        neutral: {
          50: '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#A3A3A3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        success: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
        },
        warning: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        error: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
        },
        // Legacy compatibility (now matches primary blue)
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#1B64F2',
          600: '#1D4ED8',
          700: '#1E40AF',
          800: '#1E3A8A',
          900: '#172554',
        },
        // Warm background tones (Doctoralia-inspired)
        warm: {
          50: '#FFFBF7',   // Lightest cream
          100: '#FFF5ED',  // Light peach/cream
          200: '#FFEEE3',  // Soft peach
          300: '#FFE4D4',  // Light coral
          400: '#FFD5C0',  // Peach
          500: '#FFC5AA',  // Medium peach
        },
        // Teal accent (for badges, highlights)
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',  // Main teal
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        medical: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
        },
        pharmacy: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
          800: '#075985',
          900: '#0C4A6E',
        },
        ink: {
          primary: '#171717',
          secondary: '#525252',
          muted: '#737373',
          subtle: '#A3A3A3',
          border: '#E5E5E5',
          bg: '#FAFAFA',
          inverse: '#FFFFFF'
        }
      },
      fontFamily: {
        sans: [
          'Inter var',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif'
        ]
      },
      fontSize: {
        // Clinical typography scale
        'eyebrow': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.06em' }],
        'small': ['0.875rem', { lineHeight: '1.25rem' }],
        'body': ['1rem', { lineHeight: '1.5rem' }],
        'h4': ['1.25rem', { lineHeight: '1.5rem' }],
        'h3': ['1.5rem', { lineHeight: '1.25rem' }],
        'h2': ['2rem', { lineHeight: '1.25rem', letterSpacing: '-0.02em' }],
        'h1': ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.04em' }],
        // Legacy sizes for backwards compatibility
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.875rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.75rem' }],
        '5xl': ['3rem', { lineHeight: '3.5rem' }],
        '6xl': ['3.75rem', { lineHeight: '4rem' }],
        '7xl': ['4.5rem', { lineHeight: '4.75rem' }],
      },
      spacing: {
        // Clinical spacing scale (4px base)
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '6': '1.5rem',    // 24px
        '8': '2rem',      // 32px
        '10': '2.5rem',   // 40px
        '14': '3.5rem',   // 56px
        '18': '4.5rem',   // 72px
        '24': '6rem',     // 96px
        // Legacy spacing
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      boxShadow: {
        // Premium shadow system (Shopify-inspired)
        'xs': '0 1px 2px rgba(0, 0, 0, 0.05)',
        'sm': '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
        'DEFAULT': '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
        // Interactive shadows (buttons, cards)
        'button': '0 1px 2px rgba(0, 0, 0, 0.05)',
        'button-hover': '0 4px 8px rgba(0, 0, 0, 0.12)',
        'button-active': '0 1px 1px rgba(0, 0, 0, 0.1)',
        'card': '0 0 0 1px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 0 0 1px rgba(27, 100, 242, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)',
        'card-interactive': '0 0 0 1px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.05)',
        // Focus ring (updated to blue)
        'focus-ring': '0 0 0 3px rgba(27, 100, 242, 0.4)',
        'focus-ring-error': '0 0 0 3px rgba(239, 68, 68, 0.4)',
        // Colored glows (updated to blue)
        'primary-glow': '0 4px 14px rgba(27, 100, 242, 0.4)',
        'success-glow': '0 4px 14px rgba(34, 197, 94, 0.4)',
        'error-glow': '0 4px 14px rgba(239, 68, 68, 0.4)',
        'warning-glow': '0 4px 14px rgba(245, 158, 11, 0.4)',
        // Legacy/themed shadows
        'z1': '0 1px 0 rgba(255,255,255,0.04) inset, 0 1px 2px rgba(0,0,0,0.4)',
        'z2': '0 2px 6px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05) inset',
        'brand': '0 0 0 2px rgba(43,127,255,0.15), 0 8px 24px rgba(27, 100, 255, 0.18)',
        'pharmacy': '0 8px 24px rgba(20, 184, 166, 0.15)',
        'medical': '0 8px 24px rgba(14, 165, 233, 0.15)',
        'alert': '0 8px 24px rgba(245, 158, 11, 0.15)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      },
      borderRadius: {
        // Clinical radius scale
        'sm': '0.5rem',     // 8px
        'md': '0.75rem',    // 12px
        'lg': '1rem',       // 16px
        'xl': '1.25rem',    // 20px
        'pill': '9999px',   // pill shape
        // Legacy radius
        'DEFAULT': '0.5rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      maxWidth: {
        container: '67.5rem', // 1080px clinical container
        reading: '65ch'       // Optimal reading width
      },
      backgroundImage: {
        // Gradient backgrounds
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-medical': 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 50%, #F8FAFC 100%)',
        'gradient-hero': 'linear-gradient(135deg, #F0F4FF 0%, #E0EAFF 25%, #F8FAFC 50%, #F0F9FF 75%, #E0F2FE 100%)',
        'gradient-card': 'linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
        'gradient-glass': 'linear-gradient(145deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%)',
      },
      backdropBlur: {
        'xs': '2px',
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '24px',
        '3xl': '40px',
      },
      animation: {
        // Clinical motion system
        'fade-in': 'fadeIn 130ms cubic-bezier(.16,1,.3,1)',
        'slide-up': 'slideUp 220ms cubic-bezier(.16,1,.3,1)',
        'scale-in': 'scaleIn 220ms cubic-bezier(.16,1,.3,1)',
        'count-up': 'countUp 600ms cubic-bezier(.16,1,.3,1)',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'gradient-shift': 'gradientShift 6s ease infinite',
        'bounce-gentle': 'bounceGentle 2s infinite',
        'slide-down': 'slideDown 0.4s ease-out',
        // Premium micro-interactions
        'button-press': 'buttonPress 100ms ease-out',
        'scale-up': 'scaleUp 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-in-bottom': 'slideInBottom 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slideInRight 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left': 'slideInLeft 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in-up': 'fadeInUp 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shake': 'shake 400ms cubic-bezier(0.36, 0.07, 0.19, 0.97)',
        'bounce-dot': 'bounceDot 1.4s ease-in-out infinite',
        'draw-check': 'drawCheck 300ms ease-out forwards',
        // Page/modal transitions
        'page-enter': 'pageEnter 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        'modal-enter': 'modalEnter 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'modal-exit': 'modalExit 150ms cubic-bezier(0.4, 0, 1, 1)',
        'drawer-enter': 'drawerEnter 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(6px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.98)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        countUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%': { transform: 'translateY(-8px) rotate(1deg)' },
          '66%': { transform: 'translateY(-4px) rotate(-1deg)' },
        },
        pulseGlow: {
          '0%, 100%': {
            opacity: '1',
            transform: 'scale(1)',
            boxShadow: '0 0 0 0 rgba(27, 100, 242, 0.4)'
          },
          '50%': {
            opacity: '0.9',
            transform: 'scale(1.05)',
            boxShadow: '0 0 0 10px rgba(27, 100, 242, 0)'
          },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        bounceGentle: {
          '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-8px)' },
          '60%': { transform: 'translateY(-4px)' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        // Premium keyframes
        buttonPress: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(0.98)' },
          '100%': { transform: 'scale(1)' },
        },
        scaleUp: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideInBottom: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(16px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-16px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeInUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-4px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(4px)' },
        },
        bounceDot: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-4px)' },
        },
        drawCheck: {
          '0%': { strokeDashoffset: '50' },
          '100%': { strokeDashoffset: '0' },
        },
        pageEnter: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        modalEnter: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        modalExit: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.95)', opacity: '0' },
        },
        drawerEnter: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    }
  },
  plugins: [
    // Custom plugin for icon-text utilities
    function({ addComponents }) {
      addComponents({
        '.icon-text': {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          verticalAlign: 'middle',
        },
        '.icon-text svg, .icon-text i, .icon-text img': {
          display: 'inline-block',
          flexShrink: '0',
        },
        
        // Severity Color System
        '.severity-green': {
          borderLeftColor: '#16a34a',
          backgroundColor: '#f0fdf4',
          color: '#166534',
        },
        '.severity-yellow': {
          borderLeftColor: '#ca8a04',
          backgroundColor: '#fefce8',
          color: '#713f12',
        },
        '.severity-orange': {
          borderLeftColor: '#ea580c',
          backgroundColor: '#fff7ed',
          color: '#7c2d12',
        },
        '.severity-red': {
          borderLeftColor: '#dc2626',
          backgroundColor: '#fef2f2',
          color: '#7f1d1d',
        },
        
        // Severity Badge Variants
        '.badge-green': {
          backgroundColor: '#dcfce7',
          color: '#166534',
          borderColor: '#86efac',
        },
        '.badge-yellow': {
          backgroundColor: '#fef3c7',
          color: '#713f12',
          borderColor: '#fde047',
        },
        '.badge-orange': {
          backgroundColor: '#fed7aa',
          color: '#7c2d12',
          borderColor: '#fb923c',
        },
        '.badge-red': {
          backgroundColor: '#fee2e2',
          color: '#7f1d1d',
          borderColor: '#fca5a5',
        },
        
        // Card Hierarchy
        '.card-ai': {
          '@apply flex justify-start': {},
          '@apply bg-white': {},
          '@apply border border-ink-border': {},
          '@apply rounded-lg': {},
          '@apply p-4': {},
        },
        '.card-user': {
          '@apply flex justify-end': {},
          '@apply bg-gradient-to-r from-brand-50 to-brand-100': {},
          '@apply border border-brand-200': {},
          '@apply rounded-lg': {},
          '@apply p-4': {},
        },
        '.card-system': {
          '@apply flex justify-center': {},
          '@apply bg-neutral-50': {},
          '@apply border border-neutral-200': {},
          '@apply rounded-md': {},
          '@apply p-3': {},
        },
        '.card-action': {
          '@apply relative': {},
          '@apply bg-white': {},
          '@apply border-2 border-brand-200': {},
          '@apply rounded-lg': {},
          '@apply p-4': {},
          '@apply shadow-sm': {},
          '@apply hover:shadow-md': {},
          '@apply transition-shadow': {},
        },
        '.card-referral': {
          '@apply bg-gradient-to-br from-brand-50 via-white to-brand-50/30': {},
          '@apply border-2 border-brand-200': {},
          '@apply rounded-xl': {},
          '@apply p-5': {},
          '@apply shadow-lg': {},
          '@apply hover:shadow-xl': {},
        },
      })
    }
  ]
}

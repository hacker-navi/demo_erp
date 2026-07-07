/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  
  darkMode: 'class',
  
  theme: {
    extend: {
      colors: {
        // Warm Slate surface system
        surface: {
          50:  '#FAFAF9',
          100: '#F5F5F4',
          200: '#E7E5E4',
          300: '#D6D3D1',
        },
        // Deep blue-black for headers
        ink: {
          950: '#0C0A1D',
          900: '#121029',
          800: '#1A1736',
          700: '#252240',
        },
        // Accent palette — warm and bright
        accent: {
          indigo:  '#635BFF',
          emerald: '#10B981',
          coral:   '#F97066',
          amber:   '#F59E0B',
          cyan:    '#06B6D4',
          rose:    '#FB7185',
        },
        // Brand blue
        brand: {
          DEFAULT: '#635BFF',
          light:   '#8B85FF',
          dark:    '#4840D9',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '0.875rem' }],
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-700px 0' },
          '100%': { backgroundPosition: '700px 0' },
        },
      },
      animation: {
        'fade-up':  'fadeUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer':  'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [],
}

import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}', './spa/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#EDFAF2', 100: '#D3F3E0', 200: '#A8E6C3', 300: '#6FD29E', 400: '#34B776', 500: '#139C5B', 600: '#0B8049', 700: '#09673C', 800: '#0A5232', 900: '#08432A', 950: '#03261A' },
        ink: { DEFAULT: '#0E1B14', 2: '#3D4A43', 3: '#6B7770', 4: '#9AA59F' },
        line: '#E7ECE9',
        canvas: '#F6F8F7',
        gold: '#F4B400',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', '"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,27,20,.04), 0 4px 16px rgba(14,27,20,.05)',
        lift: '0 2px 4px rgba(14,27,20,.05), 0 12px 32px rgba(14,27,20,.10)',
        ring: '0 0 0 4px rgba(19,156,91,.15)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.25)' }, '100%': { transform: 'scale(1)' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { pop: 'pop .35s ease-out', marquee: 'marquee 40s linear infinite', fadeUp: 'fadeUp .4s ease-out both' },
    },
  },
  plugins: [],
} satisfies Config;

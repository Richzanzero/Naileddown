/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Naileddown premium palette
        // Deep navy foundation with warm copper/bronze accents
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#243b53',
          900: '#102a43',
          950: '#0a1929',
        },
        // Copper/bronze brand color - premium construction feel
        copper: {
          50: '#fdf8f3',
          100: '#faeee2',
          200: '#f5d9c0',
          300: '#efc093',
          400: '#e8a066',
          500: '#d97f3e', // Primary copper
          600: '#c4672d',
          700: '#a35226',
          800: '#854325',
          900: '#6d3921',
          950: '#3b1c0f',
        },
        // Teal accent - trustworthy, professional
        teal: {
          50: '#effcf9',
          100: '#c7f7ec',
          200: '#90eedc',
          300: '#50dfca',
          400: '#21c7b3',
          500: '#0aa899',
          600: '#06877c',
          700: '#096c65',
          800: '#0c5651',
          900: '#0f4744',
          950: '#032b2a',
        },
        // Surface colors for cards and backgrounds
        surface: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#1e3a5f',
          400: '#183352',
          500: '#132b45',
          600: '#0f2338',
          700: '#0b1c2e',
          800: '#081624',
          900: '#05101a',
          950: '#030a10',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        // Mesh gradient backgrounds
        'mesh-1': `
          radial-gradient(at 0% 0%, rgba(217, 127, 62, 0.15) 0px, transparent 50%),
          radial-gradient(at 100% 0%, rgba(10, 168, 153, 0.1) 0px, transparent 50%),
          radial-gradient(at 100% 100%, rgba(217, 127, 62, 0.1) 0px, transparent 50%),
          radial-gradient(at 0% 100%, rgba(10, 168, 153, 0.08) 0px, transparent 50%)
        `,
        'mesh-2': `
          radial-gradient(at 40% 20%, rgba(217, 127, 62, 0.2) 0px, transparent 50%),
          radial-gradient(at 80% 0%, rgba(10, 168, 153, 0.15) 0px, transparent 50%),
          radial-gradient(at 0% 50%, rgba(217, 127, 62, 0.1) 0px, transparent 50%)
        `,
        'grid-pattern': `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d97f3e' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        'dots-pattern': `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='1' fill='%23d97f3e' fill-opacity='0.05'/%3E%3C/svg%3E")`,
        'noise': `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      },
      boxShadow: {
        'glow-copper': '0 0 40px -10px rgba(217, 127, 62, 0.4)',
        'glow-teal': '0 0 40px -10px rgba(10, 168, 153, 0.4)',
        'glow-sm-copper': '0 0 20px -5px rgba(217, 127, 62, 0.3)',
        'glow-sm-teal': '0 0 20px -5px rgba(10, 168, 153, 0.3)',
        'inner-glow': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
        'card-hover': '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
        'elevated': '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        glow: {
          '0%': { opacity: '0.5' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}

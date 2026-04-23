/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        display: ['"Syne"', 'system-ui', 'sans-serif'],
      },
      colors: {
        villain: {
          50:  '#fdf2f2',
          100: '#fde0e0',
          200: '#fbbfbf',
          300: '#f89090',
          400: '#f25555',
          500: '#e52828',
          600: '#c41a1a',
          700: '#9f1717',
          800: '#841717',
          900: '#6f1818',
          950: '#3d0808',
        },
        surface: {
          0:   '#0a0a0f',
          50:  '#0e0e15',
          100: '#12121a',
          200: '#17171f',
          300: '#1e1e28',
          400: '#252530',
          500: '#2e2e3a',
          600: '#3a3a48',
          700: '#4a4a5a',
        },
      },
      backgroundImage: {
        'grid-pattern': `
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow':  'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'glow':       'glow 2s ease-in-out infinite alternate',
        'scan':       'scan 3s linear infinite',
      },
      keyframes: {
        glow: {
          '0%':   { boxShadow: '0 0 5px rgba(229,40,40,0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(229,40,40,0.7), 0 0 40px rgba(229,40,40,0.3)' },
        },
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      boxShadow: {
        'villain':    '0 0 30px rgba(229,40,40,0.15)',
        'villain-lg': '0 0 60px rgba(229,40,40,0.2)',
        'card':       '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}

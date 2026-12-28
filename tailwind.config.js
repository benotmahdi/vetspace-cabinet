/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        arabic: ['"IBM Plex Sans Arabic"', '"Plus Jakarta Sans"', 'sans-serif']
      },
      colors: {
        vet: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e'
        },
        canvas: 'rgb(var(--vs-canvas) / <alpha-value>)',
        surface: 'rgb(var(--vs-surface) / <alpha-value>)',
        subtle: 'rgb(var(--vs-subtle) / <alpha-value>)',
        hairline: 'rgb(var(--vs-hairline) / <alpha-value>)',
        ink: 'rgb(var(--vs-ink) / <alpha-value>)',
        muted: 'rgb(var(--vs-muted) / <alpha-value>)',
        soft: 'rgb(var(--vs-soft) / <alpha-value>)',
        accent: 'rgb(var(--vs-accent) / <alpha-value>)',
        'accent-soft': 'rgb(var(--vs-accent-soft) / <alpha-value>)'
      },
      boxShadow: {
        card: 'var(--vs-shadow-card)',
        soft: 'var(--vs-shadow-soft)',
        pop: 'var(--vs-shadow-pop)'
      }
    }
  },
  plugins: []
};

import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        tekton: {
          navy: '#0B1B2D',
          gold: '#E2A541',
          hero: '#3A4A5B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-montserrat)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(15, 23, 42, 0.08)',
        'card-lg': '0 20px 50px -12px rgba(15, 23, 42, 0.15)',
      },
      backgroundImage: {
        'gradient-cta': 'linear-gradient(to right, #c8922e, #E2A541)',
      },
    },
  },
  plugins: [],
}
export default config

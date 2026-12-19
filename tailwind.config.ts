import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        alabaster: '#FAF9F5',
        ivory: '#F3EFE6',
        charcoal: {
          DEFAULT: '#141518',
          soft: '#1E2025',
          muted: '#2D3038',
          slate: '#5A5E6B',
        },
        gold: {
          DEFAULT: '#C5A059',
          light: '#DEC084',
          dark: '#9F7B38',
          subtle: 'rgba(197, 160, 89, 0.14)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -15px rgba(20, 21, 24, 0.08)',
        'luxury-dark': '0 24px 60px -15px rgba(0, 0, 0, 0.45)',
        gold: '0 10px 30px -10px rgba(197, 160, 89, 0.35)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #DEC084 0%, #C5A059 50%, #9F7B38 100%)',
      },
    },
  },
  plugins: [],
};

export default config;

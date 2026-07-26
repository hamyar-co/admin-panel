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
        primary: {
          DEFAULT: '#166F4E',
          50: '#E6F4EC',
          100: '#C5E4D3',
          200: '#9ACFB1',
          300: '#6BB58C',
          400: '#45A06F',
          500: '#166F4E',
          600: '#0F3D2E',
          700: '#0A2D21',
          800: '#061E15',
          900: '#030F0A',
        },
        accent: {
          DEFAULT: '#22C55E',
          50: '#E8F9EF',
          100: '#C8F0D8',
          200: '#94E4B5',
          300: '#5CD68E',
          400: '#22C55E',
          500: '#1BA34D',
        },
        brand: {
          dark: '#0F3D2E',
          green: '#166F4E',
          accent: '#22C55E',
          light: '#E6F4EC',
          neutral: '#F1F5F3',
        },
        text: {
          primary: '#1A2E1F',
          secondary: '#3D5C47',
          hint: '#6B8F78',
        },
      },
      fontFamily: {
        sans: ['var(--font-vazirmatn)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

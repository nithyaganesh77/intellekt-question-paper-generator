import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f3f4ff',
          100: '#e6e8ff',
          200: '#cfd4ff',
          300: '#aab2ff',
          400: '#7f87ff',
          500: '#5b5cf6',
          600: '#493de8',
          700: '#3b2ecd',
          800: '#27207f',
          900: '#16134d',
          950: '#090b24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(73, 61, 232, 0.14), 0 4px 12px -4px rgba(15, 23, 42, 0.06)',
        '3d': '0 14px 32px -10px rgba(79, 70, 229, 0.25), 0 4px 10px -2px rgba(6, 182, 212, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
        '3d-dark': '0 18px 40px -12px rgba(0, 0, 0, 0.65), 0 0 24px -6px rgba(99, 102, 241, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        '3d-btn': '0 6px 16px -4px rgba(79, 70, 229, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;

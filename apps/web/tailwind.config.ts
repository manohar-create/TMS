import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf8',
          100: '#d1faf0',
          200: '#a7f3e0',
          300: '#6ee7cb',
          400: '#34d3b0',
          500: '#0f766e',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        ink: {
          50: '#f7f8f8',
          100: '#eef1f1',
          200: '#d9e0df',
          300: '#b7c4c2',
          400: '#8fa19e',
          500: '#6f837f',
          600: '#586966',
          700: '#485654',
          800: '#3d4846',
          900: '#1c2423',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px rgba(15, 118, 110, 0.08)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        progress: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--progress)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s ease-out both',
        progress: 'progress 1s ease-out both',
        pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

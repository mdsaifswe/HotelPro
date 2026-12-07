/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f9',
          100: '#dce5f2',
          200: '#b9cbe5',
          300: '#8da9d3',
          400: '#5e83bd',
          500: '#3d63a1',
          600: '#2c4b82',
          700: '#243c69',
          800: '#1b2d4f',
          900: '#0f1b33',
          950: '#091020',
        },
        gold: {
          50: '#fbf8f1',
          100: '#f5ecd9',
          200: '#ead7b2',
          300: '#ddbd83',
          400: '#cfa052',
          500: '#c48935',
          600: '#ab6f29',
          700: '#8a5524',
          800: '#714523',
          900: '#5d3920',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#faf8f5',
          100: '#f6f3ed',
          200: '#ebdcd0',
          300: '#d9c3b0',
          400: '#bda28c',
          500: '#8d705c',
          600: '#705543',
          700: '#5c4536', // Primary luxury dark brown
          800: '#483528', // Dark espresso accent
          900: '#261b14',
        },
        gold: {
          50: '#fdfbf7',
          100: '#faf6ed',
          200: '#f3e9d2',
          300: '#e7d7b5',
          400: '#c6ac8f', // Soft metallic gold beige
          500: '#a3804b',
          600: '#806035',
          700: '#5e4524',
          850: '#3d2c15',
          900: '#211507',
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fffef7',
          100: '#fffbef',
          200: '#fff4d6',
          300: '#ffecbd',
          400: '#ffe4a4',
          500: '#ffdc8b', // Main butter yellow
          600: '#f0c142',
          700: '#d4a017', // Darker for better text contrast
          800: '#b8941a',
          900: '#8b7214', // Much darker for text
        },
        warm: {
          50: '#fefdf8',
          100: '#fdfaf0',
          200: '#faf5e1',
          300: '#f5eed0', // Slightly more muted
          400: '#f0e7bf',
          500: '#ebe0ae',
          600: '#e3d69d',
          700: '#d9ca8c',
          800: '#cfbe7b',
          900: '#c5b26a',
        },
        neutral: {
          50: '#fafaf9',
          100: '#f4f4f3',
          200: '#e5e5e4',
          300: '#d6d6d5',
          400: '#a8a8a7',
          500: '#737372',
          600: '#525251',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-gentle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'warm': '0 4px 14px 0 rgba(255, 220, 139, 0.2)',
        'warm-lg': '0 10px 25px -3px rgba(255, 220, 139, 0.3)',
      },
    },
  },
  plugins: [],
}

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
          600: '#f5c842',
          700: '#daa520',
          800: '#b8941a',
          900: '#967714',
        },
        warm: {
          50: '#fefdf8',
          100: '#fdfaf0',
          200: '#faf5e1',
          300: '#f7f0d2',
          400: '#f4ebc3',
          500: '#f1e6b4',
          600: '#ebe0a5',
          700: '#e5da96',
          800: '#dfd487',
          900: '#d9ce78',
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

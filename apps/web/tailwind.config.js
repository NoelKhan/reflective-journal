const colors = require('tailwindcss/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}', '../../packages/ui/src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Accent used across the app (buttons, links, focus rings). White text on
        // primary-600 meets WCAG AA contrast.
        primary: colors.indigo,
        paper: {
          light: '#FFFEF5',
          dark: '#1a1a1f',
        },
        'journal-line': {
          light: '#E0D4C8',
          dark: '#3a3a40',
        },
        margin: {
          light: '#F0C8C0',
          dark: '#8B5A5A',
        },
        ink: {
          light: '#2C3E50',
          dark: '#E8E4DF',
        },
      },
      fontFamily: {
        journal: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        handwritten: ['Caveat', 'cursive'],
      },
      spacing: {
        'journal-line': '28px',
        'hour-block': '84px',
        'margin-width': '48px',
      },
      lineHeight: {
        journal: '28px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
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
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
};

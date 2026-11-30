// Tailwind loads this file as CommonJS, so it can't use import statements.
/* eslint-disable @typescript-eslint/no-var-requires */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Same accent as the web app (Tailwind indigo); white text on primary-600 meets WCAG AA contrast.
        primary: require('tailwindcss/colors').indigo,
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
    },
  },
  plugins: [],
};

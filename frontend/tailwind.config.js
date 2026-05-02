/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-blue': '#0A0E27',
        'dark-slate': '#0F1429',
        'ocean-blue': '#0B1120',
        'glass-blue': '#1A2040',
        'neon-cyan': '#00F0FF',
        'electric-blue': '#0055FF',
      },
    },
  },
  plugins: [],
}
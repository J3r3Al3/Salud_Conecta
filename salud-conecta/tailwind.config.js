/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'salud-blue': '#2298d1',
        'salud-dark': '#1e293b',
      }
    },
  },
  plugins: [],
}
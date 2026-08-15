/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#A855F7',
          secondary: '#8B5CF6',
          accent: '#06B6D4',
        },
        surface: {
          base: '#050507',
          card: 'rgba(255,255,255,0.04)',
          border: 'rgba(255,255,255,0.06)',
        },
        text: {
          primary: '#F8FAFC',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

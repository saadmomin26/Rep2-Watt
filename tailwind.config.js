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
        dark: {
          bg: '#090D16',       // Deep futuristic black-blue
          card: '#121B2E',     // Glassy slate card back
          border: '#1E2D4A',   // Tech border
          text: '#F8FAFC',
          muted: '#94A3B8'
        },
        brand: {
          neon: '#39FF14',     // Bright Neon Green
          neonDim: '#15803D',  // Emerald-700
          accent: '#06B6D4',    // Cyan-500 for secondary accents
          glow: 'rgba(57, 255, 20, 0.15)',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-glow': '0 0 15px rgba(57, 255, 20, 0.3)',
        'neon-glow-strong': '0 0 25px rgba(57, 255, 20, 0.6)',
        'cyan-glow': '0 0 15px rgba(6, 182, 212, 0.3)',
      }
    },
  },
  plugins: [],
}

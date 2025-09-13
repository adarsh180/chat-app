/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0f0f0f',
          surface: '#1a1a1a',
          card: '#262626',
          border: '#404040',
          text: '#ffffff',
          muted: '#a3a3a3',
          accent: '#3b82f6',
          success: '#10b981',
          error: '#ef4444',
        }
      }
    },
  },
  plugins: [],
}
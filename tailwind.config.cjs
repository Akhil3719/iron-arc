/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0B0B0F',
        darkSurface: '#14141A',
        darkSurface2: '#1C1C24',
        darkBorder: '#2A2A35',
        darkText: '#F5F5F7',
        darkMuted: '#A0A0AB',
        accentOrange: '#FF6A1A',
        accentAmber: '#FFB347',
        statusSuccess: '#3DDC97',
        statusWarning: '#FFC247',
        statusDanger: '#FF5A5F',
      },
      fontFamily: {
        heading: ['Oswald', 'Bebas Neue', 'var(--font-heading)', 'sans-serif'],
        sans: ['Inter', 'var(--font-sans)', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'Hind', 'sans-serif'],
      },
      boxShadow: {
        accentGlow: '0 0 25px rgba(255, 106, 26, 0.35)',
        accentGlowSubtle: '0 0 15px rgba(255, 106, 26, 0.2)',
        cardGlow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      borderRadius: {
        card: '14px',
        pill: '999px',
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #FF6A1A 0%, #FFB347 100%)',
        'surface-gradient': 'linear-gradient(180deg, #14141A 0%, #0B0B0F 100%)',
        'card-gradient': 'linear-gradient(145deg, #1C1C24 0%, #14141A 100%)',
        'titan-gradient': 'linear-gradient(135deg, #7928CA 0%, #FF0080 100%)',
        'legend-gradient': 'linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)',
      },
    },
  },
  plugins: [],
};

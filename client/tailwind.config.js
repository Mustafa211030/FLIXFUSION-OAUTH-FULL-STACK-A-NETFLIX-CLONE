/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // FlixFusion: custom brand palette — deliberately NOT Netflix red.
      // FlixFusion's identity is a deep violet/magenta gradient instead
      // of Netflix's red, so the UI is unmistakably its own brand even
      // while mirroring Netflix's functional layout.
      colors: {
        flix: {
          bg: '#0b0a14',
          surface: '#15131f',
          surfaceLight: '#1f1c2c',
          primary: '#8b2fc9',
          primaryLight: '#b35ce8',
          accent: '#ff5ec4',
          text: '#f5f3fa',
          muted: '#9b96ab',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'flix-gradient': 'linear-gradient(135deg, #8b2fc9 0%, #ff5ec4 100%)',
      },
    },
  },
  plugins: [],
};

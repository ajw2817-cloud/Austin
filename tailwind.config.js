/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0B',
        onyx: '#121214',
        emerald: {
          50: '#E8F3EE',
          100: '#C9E2D6',
          200: '#93C4AE',
          300: '#5DA586',
          400: '#2F7F5F',
          500: '#145C42',
          600: '#0B4431',
          700: '#092A24',
          800: '#001E11',
          900: '#00130A',
        },
        champagne: {
          50: '#FBF6E9',
          100: '#F5E9C8',
          200: '#EBD49A',
          300: '#DDBB6E',
          400: '#C9A24B',
          500: '#B08A36',
          600: '#8C6B26',
          700: '#644C1B',
        },
        platinum: '#C4C4C8',
        ivory: '#F6F1E7',
        mist: '#CFCBC2',
        success: { 300: '#7FD3A6', 500: '#2E9E66', 700: '#1C6A44' },
        warning: { 300: '#F2CF83', 500: '#D9A23A', 700: '#946A1C' },
        danger: { 300: '#F2A49A', 500: '#D9564A', 700: '#93322A' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        label: ['Jost', 'system-ui', 'sans-serif'],
        body: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1200px' },
    },
  },
  plugins: [],
};

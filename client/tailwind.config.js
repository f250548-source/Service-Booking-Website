/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        noir: {
          bg: '#0A0A0A',
          surface: '#1A1A1A',
          surfaceAlt: '#1E1E1E',
          border: '#2A2A2A',
        },
        gold: {
          DEFAULT: '#C9A227',
          light: '#D4AF37',
          muted: '#8A7220',
        },
        electric: {
          DEFAULT: '#F5E960',
          yellow: '#FFEB3B',
        },
        status: {
          pending: '#C9A227',
          confirmed: '#F5E960',
          completed: '#4ADE80',
          cancelled: '#6B6B6B',
        },
        text: {
          primary: '#F2F2F2',
          secondary: '#A0A0A0',
          inverse: '#0A0A0A',
        },
      },
      fontFamily: {
        heading: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
};

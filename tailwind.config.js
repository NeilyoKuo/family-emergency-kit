/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans TC"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#FAF8F5',
        ink: '#1C2621',
        muted: '#5D6B63',
        sand: '#EFEAE1',
        sage: {
          50: '#F1F7F4',
          100: '#DCECE4',
          600: '#2E6F5E',
          700: '#235749',
        },
        terra: {
          50: '#FDF3F0',
          100: '#FADFD7',
          500: '#D95D39',
          600: '#BD4B2A',
        },
      },
    },
  },
  plugins: [],
};

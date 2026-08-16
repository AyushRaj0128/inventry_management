/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        line: '#d9e1ec',
        panel: '#f8fafc',
        brand: '#176b87',
        good: '#18794e',
        warn: '#b45309',
        danger: '#b42318'
      }
    }
  },
  plugins: []
};

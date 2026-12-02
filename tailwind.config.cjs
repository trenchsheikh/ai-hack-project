/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './pages/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: { extend: { colors: { background: '#ffffff', foreground: 'rgb(22 57 90 / <alpha-value>)', border: '#DFE9F2' } } },
  corePlugins: { preflight: false },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.jsx',
    './resources/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EBF3FE',
          100: '#D7E7FD',
          200: '#AFC FFB',
          300: '#87B7F9',
          400: '#5F9FF7',
          500: '#1A73E8',
          600: '#155CBB',
          700: '#10458D',
          800: '#0B2E5F',
          900: '#051730',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};

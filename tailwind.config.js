/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a192f',
        surface: '#112240',
        primary: '#64ffda',
        primaryHover: '#33d6b0',
        textMain: '#ccd6f6',
        textMuted: '#8892b0',
        accent: '#00b4d8',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        discord: {
          dark: '#202225',
          darker: '#2f3136',
          darkest: '#36393f',
          gray: '#40444b',
          lightGray: '#b9bbbe',
          blue: '#5865f2',
          blueHover: '#4752c4',
          green: '#3ba55d',
          red: '#ed4245'
        }
      }
    },
  },
  plugins: [],
}

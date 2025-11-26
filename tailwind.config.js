/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    // This now covers both 'src' folder (if you have it) and root folder
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0F172A',
        surface: '#1E293B',
        primary: '#38BDF8',   // Light Blue
        secondary: '#818CF8', // Indigo
        accent: '#2DD4BF',    // Teal
        Red: '#ff0000ff',
        Yellow: '#fbff00ff',
        Green: '#00ff37ff',
        Blue: '#0400ffff',



      },
      scale: {
        '175': '1.75',
      },
      transitionDuration: {
        '4000': '4000ms',
      }
    },
  },
  plugins: [],
};
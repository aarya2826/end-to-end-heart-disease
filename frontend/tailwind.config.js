/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        coral: {
          400: "#f08080",
          500: "#e76f6f",
          600: "#d45a5a",
        },
        tealish: {
          400: "#4fd1c5",
          500: "#2bb3a8",
          600: "#1f8f87",
        },
      },
      fontFamily: {
        sans: ["Inter", "Poppins", "system-ui", "sans-serif"],
        display: ["Poppins", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 28px rgba(232, 111, 111, 0.45)",
      },
    },
  },
  plugins: [],
};

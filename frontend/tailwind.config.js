/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#0b1a38", 900: "#10234a", 800: "#16295a", 700: "#1e3366" },
        gold: { 300: "#f3d98b", 400: "#e2bf6a", 500: "#cfa64d", 700: "#8a6a12" },
        ink: "#0f1f44",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { coral: "#E8845C", ink: "#ECE8E0", bg: "#050505", panel: "#0E0E0E", line: "#1E1E1E" },
      fontFamily: { sans: ["DM Sans", "system-ui", "sans-serif"], serif: ["Instrument Serif", "serif"] },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#ffffff",
        panel: "#d9d9d9",
        dice: "#ffb2b2",
        danger: "#ff4444",
        action: "#60d2ff",
        tab: "#c57300",
        ink: "#111111"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 20px 70px rgba(17, 17, 17, 0.12)"
      }
    }
  },
  plugins: []
};

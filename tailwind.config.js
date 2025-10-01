/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#E63946",   // Headlines, buttons
        secondary: "#1D3557", // Navbar, headers
        accent: "#457B9D",    // Links, category tags
        dark: "#121212",      // Dark background
        light: "#F8F9FA",     // Light background
        textPrimary: "#212529",
        textSecondary: "#6C757D",
      },
    },
  },
  plugins: [],
};

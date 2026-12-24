import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FAF7F2",
        surface: "#F3EFE8",
        card: "#FFFFFF",
        border: "#E6E1D8",
        forest: {
          DEFAULT: "#183B2B",
          dark: "#122D21",
          mid: "#315B3C",
          soft: "#E8F0DB",
          sage: "#DCE8C8",
        },
        gold: {
          DEFAULT: "#E9A52D",
          dark: "#C9891B",
        },
        primary: {
          DEFAULT: "#183B2B",
          dark: "#122D21",
          light: "#315B3C",
          soft: "#E8F0DB",
        },
        secondary: {
          DEFAULT: "#315B3C",
          light: "#E8F0DB",
        },
        brand: {
          text: "#20231F",
          muted: "#77736D",
          cream: "#FAF7F2",
          beige: "#F2ECE2",
          border: "#E6E1D8",
        },
      },
      fontFamily: {
        sans: ["'Inter'", "'DM Sans'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        heading: ["'DM Sans'", "'Inter'", "sans-serif"],
        serif: ["'Playfair Display'", "Georgia", "Cambria", "serif"],
        inter: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 10px rgba(24, 59, 43, 0.05)",
        card: "0 6px 22px rgba(24, 59, 43, 0.06)",
        hover: "0 12px 28px rgba(24, 59, 43, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;

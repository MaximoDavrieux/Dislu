import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/{**,.client,.server}/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        text: {
          light: '#081016',
          dark: '#e9f1f7',
        },
        background: {
          light: '#f7fbfd',
          dark: '#020608',
        },
        primary: {
          light: '#339edb',
          dark: '#248ecc',
        },
        secondary: {
          light: '#82c9f2',
          dark: '#0d547d',
        },
        accent: {
          light: '#3aaff8',
          dark: '#077cc5',
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          "Apple Color Emoji",
          "Segoe UI Emoji",
          "Segoe UI Symbol",
          "Noto Color Emoji",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;

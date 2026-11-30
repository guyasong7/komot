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
        // KOMOT Brand Colors
        primary: {
          DEFAULT: "#166534",
          light: "#16A34A",
          dark: "#14532D",
        },
        secondary: {
          DEFAULT: "#16A34A",
          light: "#22C55E",
        },
        background: {
          DEFAULT: "#FFFFFF",
          secondary: "#F8FAFC",
        },
        text: {
          DEFAULT: "#1E293B",
          muted: "#64748B",
        },
        border: {
          DEFAULT: "#E2E8F0",
        },
        warning: "#D97706",
        error: "#DC2626",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

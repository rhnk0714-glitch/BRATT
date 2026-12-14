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
        // Bustino-inspired Editorial Light Luxury Palette
        canvas: {
          DEFAULT: "#FFFFFF",
          cream: "#F6F2EC",
          card: "#F7F6F4",
          subtle: "#F5F4F2",
          drawer: "#F3F3F3",
        },
        ink: {
          DEFAULT: "#121212",
          dark: "#181818",
          button: "#222222",
          muted: "#666666",
          subtle: "#777777",
        },
        navy: {
          DEFAULT: "#242833",
          light: "#334FB4",
        },
        line: {
          DEFAULT: "#E8E5E2",
          light: "#E5E5E5",
          cream: "#D5D0C8",
        },
        sale: {
          DEFAULT: "#C62828",
          dark: "#B42318",
        },
        star: {
          DEFAULT: "#805800",
          warm: "#B45309",
        },
        // Keep legacy semantic aliases mapped cleanly so any shared utility remains crisp
        obsidian: {
          DEFAULT: "#FFFFFF",
          card: "#FFFFFF",
          surface: "#F7F6F4",
          border: "#E8E5E2",
          hover: "#121212",
          deep: "#F6F2EC",
        },
        cream: {
          DEFAULT: "#121212",
          muted: "#666666",
        },
        crimson: {
          DEFAULT: "#C62828",
          bright: "#B42318",
          deep: "#991B1B",
        },
        gold: {
          DEFAULT: "#805800",
          light: "#B45309",
        },
      },
      fontFamily: {
        display: ["var(--font-alegreya)", "Georgia", "serif"],
        serif: ["var(--font-alegreya)", "Georgia", "serif"],
        sans: ["var(--font-josefin)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        "editorial-card": "0 3px 14px rgba(20, 20, 20, 0.06)",
        "editorial-hover": "0 9px 24px rgba(20, 20, 20, 0.11)",
        "editorial-btn": "0 4px 15px rgba(18, 18, 18, 0.06)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        "marquee-reverse": "marquee-reverse 34s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

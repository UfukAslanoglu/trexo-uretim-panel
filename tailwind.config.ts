import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        trexo: {
          bg: "#0a0e14",
          panel: "#11151d",
          panel2: "#161b25",
          border: "#232a38",
          accent: "#00d1b2",
          accent2: "#3b82f6",
          warn: "#f59e0b",
          danger: "#ef4444",
          success: "#22c55e",
          text: "#e6ecf5",
          muted: "#8b93a5",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 4px 24px -8px rgba(0,0,0,0.5)",
        glow: "0 0 0 1px rgba(0,209,178,0.25), 0 0 24px -4px rgba(0,209,178,0.35)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};

export default config;

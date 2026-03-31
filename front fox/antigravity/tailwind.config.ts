import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        fox: {
          orange: "#d95a2e",
          bg: "#f3f4f6",
          surface: "#ffffff",
          border: "#e5e7eb",
          text: {
            primary: "#111827",
            secondary: "#6b7280",
          },
        },
        primary: {
          DEFAULT: "#d95a2e",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#3b82f6",
          foreground: "#ffffff",
        },
        tertiary: {
          DEFAULT: "#f59e0b",
          foreground: "#ffffff",
        },
        danger: "#ef4444",
        success: "#22c55e",
        background: "#f3f4f6",
        foreground: "#111827",
        card: "#ffffff",
        border: "#e5e7eb",
      },
      fontFamily: {
        grotesk: ["var(--font-space-grotesk)", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
      },
      boxShadow: {
        "fox-soft": "0 2px 10px -2px rgba(0, 0, 0, 0.05), 0 1px 4px -1px rgba(0, 0, 0, 0.03)",
        "fox-card": "0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02)",
      },
    },
  },
  plugins: [],
};
export default config;

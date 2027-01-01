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
        stage: {
          950: "#05030A",
          900: "#090612",
          850: "#120D24",
          800: "#1B1436",
        },
        vma: {
          pink: "#FF2E93",
          violet: "#9333EA",
          cyan: "#00E5FF",
          gold: "#FFD600",
          lime: "#A3FF12",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        "neon-pink": "0 0 30px -5px rgba(255, 46, 147, 0.55)",
        "neon-cyan": "0 0 30px -5px rgba(0, 229, 255, 0.45)",
        "neon-gold": "0 0 35px -5px rgba(255, 214, 0, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;

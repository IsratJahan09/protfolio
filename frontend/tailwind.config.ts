import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Unbounded Variable'", "system-ui", "sans-serif"],
        sans: ["'Sora Variable'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      colors: {
        void: "#02030a",
        abyss: "#060b1f",
        lumen: "#67e8f9",
        nyra: "#f0abfc",
      },
    },
  },
  plugins: [],
};
export default config;

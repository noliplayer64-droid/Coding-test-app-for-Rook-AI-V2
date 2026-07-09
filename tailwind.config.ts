import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        corvid: {
          bg: "#000000",
          panel: "#0a0a0f",
          card: "#12121a",
          border: "#26263a",
          purple: "#a855f7",
          cyan: "#22d3ee",
        },
      },
      boxShadow: {
        glow: "0 0 18px rgba(168, 85, 247, 0.35)",
        glowcyan: "0 0 18px rgba(34, 211, 238, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;

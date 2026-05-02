import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        warganet: {
          DEFAULT: "#dc2626",
          dark: "#7f1d1d",
          darker: "#450a0a",
          light: "#fecaca",
          accent: "#fca5a5",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

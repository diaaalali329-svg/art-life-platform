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
        alabaster: "#F5F2EB",
        paper: "#FCFBF8",
        sand: "#EAE4D7",
        hairline: "#D8D1C3",
        ink: "#151412",
        slatewarm: "#57524A",
        copper: "#B4532A",
        copperdark: "#8E3E1C",
        studio: "#131210",
        studiocard: "#1C1A17",
        studioline: "#2E2B25",
      },
      fontFamily: {
        sans: ["var(--font-ibm-arabic)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

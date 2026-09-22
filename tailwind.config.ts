import typography from "@tailwindcss/typography";
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./content/**/*.mdx"],
  theme: {
    extend: {},
  },
  plugins: [typography],
} satisfies Config;

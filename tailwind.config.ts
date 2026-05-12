import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"] },
      boxShadow: {
        glass: "0 24px 80px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.12)",
        card: "0 18px 45px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.10)"
      },
      backdropBlur: { glass: "28px" }
    }
  },
  plugins: []
};
export default config;

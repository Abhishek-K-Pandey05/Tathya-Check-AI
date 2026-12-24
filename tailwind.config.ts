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
        bg: {
          primary: "#0B0F19",
          secondary: "#111827",
          card: "#171F2E",
          elevated: "#1E293B",
        },
        accent: {
          blue: "#3B82F6",
          cyan: "#06B6D4",
        },
        status: {
          success: "#10B981",
          warning: "#F59E0B",
          error: "#EF4444",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(ellipse 65% 50% at 50% -10%, rgba(59, 130, 246, 0.22), rgba(6, 182, 212, 0.08) 45%, transparent 75%)",
        "card-gradient":
          "linear-gradient(145deg, rgba(23, 31, 46, 0.92), rgba(17, 24, 39, 0.82))",
      },
      boxShadow: {
        glow: "0 0 28px -6px rgba(59, 130, 246, 0.4)",
        "glow-cyan": "0 0 28px -6px rgba(6, 182, 212, 0.35)",
        "glow-pro": "0 0 42px -8px rgba(59, 130, 246, 0.48)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

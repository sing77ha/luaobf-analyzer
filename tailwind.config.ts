import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0A0D12",
          900: "#0E1218",
          850: "#11151D",
          800: "#161B25",
          700: "#1E2530",
          600: "#2B3441",
          border: "#232B37"
        },
        ink: {
          100: "#E9ECF2",
          300: "#B7C0CE",
          500: "#7A8699",
          700: "#4C5665"
        },
        signal: {
          cyan: "#4FD6BE",
          cyanDim: "#2C8F80",
          amber: "#E8A23D",
          red: "#E1524B",
          violet: "#8B7FE8"
        }
      },
      fontFamily: {
        // next/font/google exposes the loaded font through a CSS custom
        // property (set on <html> via the `variable` option in
        // app/layout.tsx), not a plain font-family name - referencing the
        // name directly here would silently fall back to system fonts.
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      backgroundImage: {
        "hex-grid":
          "linear-gradient(rgba(79,214,190,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(79,214,190,0.055) 1px, transparent 1px)"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(79,214,190,0.25), 0 0 24px rgba(79,214,190,0.12)"
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" }
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" }
        }
      },
      animation: {
        scan: "scan 3.5s linear infinite",
        blink: "blink 1.6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;

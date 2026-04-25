import type { Config } from "tailwindcss";

/**
 * Design tokens from UI_UX/stitch_glassy_brand_content_studio/quanticle/DESIGN.md
 * and Tailwind config in the Stitch HTML exports.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#121410",
        "on-background": "#e2e3dc",
        "on-surface": "#e2e3dc",
        "on-surface-variant": "#c2c7c7",
        surface: "#121410",
        "surface-dim": "#121410",
        "surface-bright": "#373a35",
        "surface-container-lowest": "#0c0f0b",
        "surface-container-low": "#1a1c18",
        "surface-container": "#1e201c",
        "surface-container-high": "#282b26",
        "surface-container-highest": "#333531",
        "surface-variant": "#333531",
        "primary-container": "#222f30",
        primary: "#bbc9ca",
        "on-primary": "#263334",
        "on-primary-container": "#899798",
        "primary-fixed": "#d7e5e6",
        "primary-fixed-dim": "#bbc9ca",
        "on-primary-fixed": "#111e1f",
        "on-primary-fixed-variant": "#3c494a",
        secondary: "#a2d1b2",
        "on-secondary": "#093822",
        "secondary-container": "#244f37",
        "on-secondary-container": "#91c0a1",
        "secondary-fixed": "#beeecd",
        "secondary-fixed-dim": "#a2d1b2",
        tertiary: "#b0ceb3",
        "on-tertiary": "#1c3623",
        "tertiary-container": "#18321f",
        "on-tertiary-container": "#7e9b82",
        "tertiary-fixed": "#cbeace",
        "tertiary-fixed-dim": "#b0ceb3",
        "on-tertiary-fixed": "#06200f",
        mint: "#C9E8CC",
        outline: "#8c9292",
        "outline-variant": "#424848",
        "surface-tint": "#bbc9ca",
        error: "#ffb4ab",
        "on-error": "#690005",
        "error-container": "#93000a",
        "on-error-container": "#ffdad6",
        "inverse-surface": "#e2e3dc",
        "inverse-on-surface": "#2f312d",
        "inverse-primary": "#536162",
      },
      fontFamily: {
        headline: [
          "var(--font-space-grotesk)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        body: [
          "var(--font-manrope)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        label: ["var(--font-manrope)", "sans-serif"],
      },
      fontSize: {
        "headline-xl": [
          "2.75rem",
          { lineHeight: "1.1", fontWeight: "700", letterSpacing: "-0.02em" },
        ],
        "headline-lg": [
          "2rem",
          { lineHeight: "1.2", fontWeight: "600", letterSpacing: "-0.01em" },
        ],
        "headline-md": ["1.5rem", { lineHeight: "1.3", fontWeight: "600" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        "label-md": [
          "0.75rem",
          { lineHeight: "1", fontWeight: "600", letterSpacing: "0.05em" },
        ],
      },
      spacing: {
        gutter: "1.5rem",
      },
      boxShadow: {
        cta: "0 0 24px rgba(162, 209, 178, 0.2)",
        "cta-lg": "0 0 40px rgba(162, 209, 178, 0.2)",
        innerGlass: "inset 0 1px 1px 0 rgba(255, 255, 255, 0.05)",
        nav: "0 -8px 32px rgba(0, 0, 0, 0.3)",
      },
    },
  },
  plugins: [],
};

export default config;

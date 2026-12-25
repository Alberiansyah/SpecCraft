import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "Cascadia Mono", "Consolas", "monospace"],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        hover: "var(--bg-hover)",
        ink: {
          primary: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
          inverse: "var(--ink-inverse)",
        },
        line: {
          subtle: "var(--border-subtle)",
          DEFAULT: "var(--border-default)",
          strong: "var(--border-strong)",
        },
        accent: {
          DEFAULT: "var(--accent-primary)",
          hover: "var(--accent-hover)",
          soft: "var(--accent-soft)",
        },
        info: {
          ink: "var(--info-ink)",
          soft: "var(--info-soft)",
        },
        safe: {
          ink: "var(--safe-ink)",
          soft: "var(--safe-soft)",
        },
        warn: {
          ink: "var(--warn-ink)",
          soft: "var(--warn-soft)",
        },
        danger: {
          ink: "var(--danger-ink)",
          soft: "var(--danger-soft)",
        },
      },
      borderRadius: {
        tag: "4px",
        ctl: "6px",
        panel: "8px",
        modal: "12px",
      },
      boxShadow: {
        popover: "0 12px 32px -8px rgba(23, 22, 20, 0.14)",
      },
    },
  },
  plugins: [],
};
export default config;

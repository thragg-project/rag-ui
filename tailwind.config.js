/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(214 20% 88%)",
        input: "hsl(214 20% 88%)",
        ring: "hsl(201 94% 43%)",
        background: "hsl(210 33% 98%)",
        foreground: "hsl(222 47% 11%)",
        primary: {
          DEFAULT: "hsl(207 90% 54%)",
          foreground: "hsl(210 40% 98%)",
        },
        muted: {
          DEFAULT: "hsl(214 32% 94%)",
          foreground: "hsl(215 16% 39%)",
        },
        card: {
          DEFAULT: "hsl(0 0% 100%)",
          foreground: "hsl(222 47% 11%)",
        },
      },
      borderRadius: {
        lg: "1rem",
        md: "0.75rem",
        sm: "0.5rem",
      },
      boxShadow: {
        panel: "0 16px 40px -24px rgba(15, 23, 42, 0.25)",
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top left, rgba(14, 165, 233, 0.18), transparent 40%), radial-gradient(circle at top right, rgba(56, 189, 248, 0.18), transparent 35%)",
      },
    },
  },
  plugins: [],
};

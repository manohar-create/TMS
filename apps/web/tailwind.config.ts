import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8ff",
          100: "#d9eeff",
          600: "#1677ff",
          700: "#0f5fd1",
          900: "#0a325f"
        }
      }
    }
  },
  plugins: []
};

export default config;

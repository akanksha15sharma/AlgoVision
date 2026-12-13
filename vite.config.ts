import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { visualAliases } from "./scripts/visual-features.mjs";
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ["react", "react-dom", "three"],
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
      ...visualAliases(),
    },
  },
});

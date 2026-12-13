import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@motion-runtime": new URL(
        "./src/features/visuals/fallback/motion.tsx",
        import.meta.url,
      ).pathname,
      "@scene-renderer": new URL(
        "./src/features/visuals/fallback/AlgorithmScene.tsx",
        import.meta.url,
      ).pathname,
    },
  },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] },
});

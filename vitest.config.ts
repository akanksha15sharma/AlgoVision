import { defineConfig, configDefaults } from "vitest/config";
import { visualFeatures } from "./scripts/visual-features.mjs";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      ...(visualFeatures().three
        ? {
            "@react-three/fiber": new URL(
              "./node_modules/@react-three/fiber/dist/react-three-fiber.esm.js",
              import.meta.url,
            ).pathname,
            three: new URL(
              "./node_modules/three/build/three.module.js",
              import.meta.url,
            ).pathname,
          }
        : {}),
      "@structure-renderer": new URL("./src/features/structures/Diagram.tsx", import.meta.url).pathname,
      "@playground-renderer": new URL(
        "./src/features/visuals/fallback/PlaygroundRenderer.tsx",
        import.meta.url,
      ).pathname,
      "@motion-runtime": new URL(
        "./src/features/visuals/fallback/motion.tsx",
        import.meta.url,
      ).pathname,
      "@scene-renderer": new URL(
        "./src/features/visuals/fallback/SceneRenderer.tsx",
        import.meta.url,
      ).pathname,
    },
  },
  test: {
    environment: "jsdom",
    server: { deps: { inline: ["@react-three/fiber", "three"] } },
    setupFiles: ["./src/test/setup.ts"],
    exclude: [
      ...configDefaults.exclude,
      "scripts/**", // Node deployment tests run through test:deployment.
      ...(visualFeatures().three && visualFeatures().motion
        ? []
        : ["src/features/visuals/integration/**"]),
    ],
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {environmentMetadata,metadataPlugin} from "./scripts/site-metadata.mjs";
import { visualAliases } from "./scripts/visual-features.mjs";
const site=environmentMetadata();
export default defineConfig({
  define:{__SITE_ORIGIN__:JSON.stringify(site.origin),__SITE_INDEXABLE__:JSON.stringify(site.indexable)},
  plugins: [react(), tailwindcss(), metadataPlugin(site)],
  resolve: {
    dedupe: ["react", "react-dom", "three"],
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
      ...visualAliases(),
    },
  },
});

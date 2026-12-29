import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const local = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // The registered Vanta files aren't in the ThreeUI 1.2.0 npm release.
  resolve: {
    alias: {
      "@designcodeio/threeui/style.css": local("./src/shaders/threeui.css"),
      "@designcodeio/threeui": local("./src/shaders/aura-weekly-november-2026/VantaRiftLandingPage.tsx"),
    },
  },
  build: {
    rollupOptions: {
      input: { index: local("./index.html"), vanta: local("./vanta/index.html") },
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/three/")) return "three";
          if (
            id.includes("/node_modules/@babylonjs/") ||
            id.includes("/node_modules/playcanvas/")
          )
            return "geometry";
        },
      },
    },
  },
});

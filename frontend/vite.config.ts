import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

/**
 * Standard Vite config for VisualHunt frontend.
 */
export default defineConfig({
  plugins: [
    // TanStack Router file-based routing — must come BEFORE React plugin.
    TanStackRouterVite({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  server: {
    port: 5173,
    host: true,
    cors: true,
    strictPort: true,
    hmr: {
      host: "localhost",
      protocol: "ws",
    },
  },
  build: {
    target: "esnext",
    sourcemap: true,
  },
});

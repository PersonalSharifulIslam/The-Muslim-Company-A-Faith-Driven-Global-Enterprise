import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

import fs from "fs";

// Founder/CEO photo (updated 21 December 2026): the new portrait is stored as
// base64 text with the source assets and written over the copied public files
// at build time, so the photo keeps its existing URLs
// (/images/shariful-islam.jpg and /shariful-islam-ceo.png).
function founderPhotoPlugin() {
  let root = import.meta.dirname;
  let outDir = path.resolve(import.meta.dirname, "dist/public");
  return {
    name: "founder-photo",
    configResolved(config: any) {
      root = config.root;
      outDir = path.isAbsolute(config.build.outDir)
        ? config.build.outDir
        : path.resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      const jpg = Buffer.from(
        fs.readFileSync(path.resolve(root, "src/assets/shariful-islam-photo.jpg.b64.txt"), "utf8").replace(/\s/g, ""),
        "base64",
      );
      const png = Buffer.from(
        fs.readFileSync(path.resolve(root, "src/assets/shariful-islam-photo.png.b64.txt"), "utf8").replace(/\s/g, ""),
        "base64",
      );
      const targets: Array<[string, Buffer]> = [
        ["images/shariful-islam.jpg", jpg],
        ["shariful-islam-ceo.jpg", jpg],
        ["shariful-islam-ceo.png", png],
        ["images/shariful-islam.png", png],
      ];
      for (const [rel, data] of targets) {
        const dest = path.resolve(outDir, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, data);
      }
    },
  };
}

const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 3000;
const basePath = process.env.BASE_PATH || "/";

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    founderPhotoPlugin(),
    ...(!isProd && process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-runtime-error-modal").then(m => m.default()),
          await import("@replit/vite-plugin-cartographer").then(m =>
            m.cartographer({ root: path.resolve(import.meta.dirname, "..") })
          ),
          await import("@replit/vite-plugin-dev-banner").then(m => m.devBanner()),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "vendor-react";
          }
          if (id.includes("node_modules/framer-motion")) {
            return "vendor-motion";
          }
          if (id.includes("node_modules/lucide-react") || id.includes("node_modules/react-icons")) {
            return "vendor-icons";
          }
          if (id.includes("node_modules/@supabase/supabase-js")) {
            return "vendor-supabase";
          }
          if (id.includes("node_modules/jspdf")) {
            return "vendor-pdf";
          }
          if (id.includes("node_modules/recharts")) {
            return "vendor-charts";
          }
          if (id.includes("node_modules/@tanstack/react-query")) {
            return "vendor-query";
          }
        },
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});

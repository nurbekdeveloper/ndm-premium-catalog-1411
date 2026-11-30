import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { copyFileSync } from "node:fs";
import { componentTagger } from "lovable-tagger";

const spaFallback = () => ({
  name: "spa-404-fallback",
  closeBundle() {
    copyFileSync("dist/index.html", "dist/404.html");
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger(), spaFallback()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Kutubxonalarni alohida fayllarga ajratamiz: brauzer ularni keshda saqlaydi
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return "react";
          if (id.includes("@radix-ui") || id.includes("lucide-react")) return "ui";
        },
      },
    },
  },
}));

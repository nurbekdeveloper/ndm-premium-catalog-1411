import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { componentTagger } from "lovable-tagger";

const spaFallback = () => ({
  name: "spa-404-fallback",
  closeBundle() {
    copyFileSync("dist/index.html", "dist/404.html");
  },
});

// Har bir build'da barcha mahsulotlar bilan sitemap.xml yaratiladi
const sitemap = () => ({
  name: "ndm-sitemap",
  closeBundle() {
    const base = "https://ndm.uz";
    const today = new Date().toISOString().split("T")[0];
    const source = readFileSync("src/data/products.ts", "utf-8");
    const list = source.slice(source.indexOf("export const products"), source.indexOf("export const categories"));
    const ids = [...new Set([...list.matchAll(/^ {4}id: "([^"]+)"/gm)].map((m) => m[1]))];
    const pages = [
      ["/", "1.0", "daily"],
      ["/catalog", "0.9", "daily"],
      ["/solutions", "0.8", "weekly"],
      ["/partners", "0.8", "weekly"],
      ["/team", "0.7", "monthly"],
      ["/contact", "0.9", "monthly"],
      ...ids.map((id) => [`/product/${encodeURI(id)}`, "0.8", "weekly"]),
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(
        ([path, priority, freq]) =>
          `  <url><loc>${base}${path}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${priority}</priority></url>`,
      ),
      "</urlset>",
      "",
    ].join("\n");
    writeFileSync("dist/sitemap.xml", xml);
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger(), spaFallback(), sitemap()].filter(Boolean),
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

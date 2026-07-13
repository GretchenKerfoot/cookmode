import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Match the web app's "@/..." alias so shared components resolve.
    alias: { "@": path.resolve(__dirname, "..") },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        cook: path.resolve(__dirname, "cook.html"),
        background: path.resolve(__dirname, "src/background.ts"),
      },
      output: {
        // The manifest references background.js by name; keep it stable.
        entryFileNames: (chunk) =>
          chunk.name === "background" ? "background.js" : "assets/[name]-[hash].js",
      },
    },
  },
});

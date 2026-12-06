import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Chemin de base relatif : le site fonctionne aussi bien sur
// https://<compte>.github.io/<depot>/ que sur un domaine personnalisé,
// sans rien modifier. Pour forcer un chemin absolu : BASE_PATH=/mon-depot/
export default defineConfig({
  base: process.env.BASE_PATH ?? "./",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
  },
});

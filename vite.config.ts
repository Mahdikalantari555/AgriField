import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative asset URLs work both under a GitHub Pages project path and
  // inside Capacitor's file:///android_asset/public/ WebView origin.
  base: "./",
  plugins: [react()],
  server: { host: "0.0.0.0" },
  build: { sourcemap: true }
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

declare const process: {
  env: Record<string, string | undefined>;
};

export default defineConfig({
  base: process.env.GITHUB_ACTIONS === "true" ? "/AgriField/" : "/",
  plugins: [react()],
  server: { host: "0.0.0.0" },
  build: { sourcemap: true }
});

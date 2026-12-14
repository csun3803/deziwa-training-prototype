import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

/** GitHub Pages 子路径：仅 `vite build` 读取 `APP_BASE`；dev/preview 固定 `/`，避免 shell 残留子路径 */
const isProdBuild = process.argv.includes("build");
const base = isProdBuild && process.env.APP_BASE ? process.env.APP_BASE : "/";

export default defineConfig({
  base,
  plugins: [react(), tsconfigPaths()],
  server: {
    host: true,
    port: 5176,
    open: "/login",
  },
  preview: {
    host: true,
    port: 5176,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

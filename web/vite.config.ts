import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

/** GitHub Pages 子路径：构建时 `APP_BASE=/仓库名/`；本地默认 `/` */
const base = process.env.APP_BASE || "/";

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

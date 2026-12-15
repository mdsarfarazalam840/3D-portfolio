// Dev-only config: same as vite.config.ts but with cacheDir pointed at /tmp
// (the mounted node_modules/.vite dir is write-locked in this environment).
import { mergeConfig, defineConfig } from "vite";
import base from "./vite.config.ts";

export default mergeConfig(base, defineConfig({
  cacheDir: "/tmp/vite-cache",
  server: { port: 5173, strictPort: true },
}));

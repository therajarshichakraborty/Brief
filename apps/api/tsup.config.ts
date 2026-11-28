import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  platform: "node",
  target: "node24",
  clean: true,
  sourcemap: true,
  noExternal: [/^@news-aggrigator\//],
};

export default defineConfig([
  { ...shared, entry: { server: "main.ts" }, outDir: "dist" },
  { ...shared, entry: { index: "vercel-entry.ts" }, outDir: "build" },
]);

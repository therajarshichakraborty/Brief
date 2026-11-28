import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm"],
  platform: "node",
  target: "node24",
  clean: true,
  sourcemap: true,
  noExternal: [/^@news-aggrigator\//],
};

// Vercel's Node runtime refuses require() of ES modules (ERR_REQUIRE_ESM), and several CommonJS
// dependencies do exactly that (e.g. natural -> afinn-165).
// So the Vercel build bundles every dependency: esbuild resolves those requires at build time.
// Bundled CommonJS code still calls require() for Node built-ins and uses __dirname, so provide them.
const VERCEL_BANNER = [
  'import { createRequire as __createRequire } from "node:module";',
  'import { fileURLToPath as __fileURLToPath } from "node:url";',
  'import { dirname as __pathDirname } from "node:path";',
  "const require = __createRequire(import.meta.url);",
  "const __filename = __fileURLToPath(import.meta.url);",
  "const __dirname = __pathDirname(__filename);",
].join("\n");

export default defineConfig([
  { ...shared, entry: { server: "main.ts" }, outDir: "dist" },
  {
    ...shared,
    entry: { index: "vercel-entry.ts" },
    outDir: "build",
    // Everything except express, which stays a real import: Vercel's Express preset rejects an
    // entrypoint whose source doesn't import express. Express and its dependencies are CommonJS
    // all the way down, so loading it from node_modules is safe.
    noExternal: [/^(?!express$)/],
    banner: { js: VERCEL_BANNER },
    // Node ignores source maps unless started with --enable-source-maps, so don't ship them.
    sourcemap: false,
  },
]);

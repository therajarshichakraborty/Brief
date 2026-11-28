// Vercel entrypoint. Vercel's Express preset only looks for app/index/server.{js,ts,...} at the
// project root or in src/, so this is the one file here that matches those names. It re-exports
// the tsup bundle built from vercel-entry.ts. The bundle inlines the workspace packages, which
// ship raw TypeScript that Node can't load from node_modules.
// Keep other files from matching those names: Vercel would pick one of them up instead.
export { default } from "./build/index.js";

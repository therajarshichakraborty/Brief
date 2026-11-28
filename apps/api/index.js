// Vercel entrypoint. Vercel's Express preset only looks for app/index/server.{js,ts,...} at the
// project root or in src/, and it only accepts a file whose source imports express. So this is
// the one file here that matches those names. Keep other files from matching them, or Vercel
// picks one of them up instead.
//
// The real app is the tsup bundle built from vercel-entry.ts. It inlines every dependency,
// because Vercel's runtime rejects require() of ES modules (see tsup.config.ts). This file
// mounts that bundled app on a minimal express app, which is also what the import check needs.
import express from "express";
import bundledApp from "./build/index.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(bundledApp);

export default app;

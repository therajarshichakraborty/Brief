// Source of the Vercel function: tsup builds it to build/index.js, which Vercel serves because the
// project's output directory is "build" (see vercel.json). Keep this file's name from matching
// app/index/server.*, or Vercel's Express preset could pick up the TypeScript source instead.
// The long-running server (main.ts) is not used there: no listener, no in-process cron.
import { scaffoldApplication } from "./create-app";

export default scaffoldApplication();

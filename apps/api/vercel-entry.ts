// Entry point for Vercel. tsup bundles it to build/index.js, which Vercel's Express runtime serves.
// The long-running server (server.ts) is not used there: no listener, no in-process cron.
import { scaffoldApplication } from "./app";

export default scaffoldApplication();

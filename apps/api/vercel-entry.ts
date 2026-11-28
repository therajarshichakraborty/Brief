// Source of the Vercel bundle: tsup builds it to build/index.js, which ./index.js re-exports as the
// function entrypoint. The long-running server (main.ts) is not used there: no listener, no in-process cron.
import { scaffoldApplication } from "./create-app";

export default scaffoldApplication();

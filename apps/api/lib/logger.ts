import { env } from "@news-aggrigator/env";
import { pino } from "pino";

// pino-pretty is a dev dependency and isn't shipped to Vercel, so never use it there.
const usePrettyLogs = env.NODE_ENV === "development" && !process.env.VERCEL;

export const logger = pino({
  level: env.LOG_LEVEL,
  ...(usePrettyLogs && {
    transport: { target: "pino-pretty", options: { colorize: true, ignore: "pid,hostname" } },
  }),
});

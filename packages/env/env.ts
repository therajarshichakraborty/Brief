import { z } from "zod";

const envSchema = z.object({
  // On Vercel, default to production when NODE_ENV isn't set explicitly.
  NODE_ENV: z.enum(["development", "production", "test"]).default(process.env.VERCEL ? "production" : "development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  WEB_ORIGIN: z.url(),
  SYNC_CRON: z.string().default("0 * * * *"),
  CRON_SECRET: z.string().min(16).optional(),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
  process.exit(1);
}

export const env = parsed.data;

export type Env = z.infer<typeof envSchema>;

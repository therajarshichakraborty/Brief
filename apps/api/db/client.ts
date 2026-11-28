import { env } from "@news-aggrigator/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export const pool = new Pool({ connectionString: env.DATABASE_URL, max: env.DB_POOL_MAX });
export const db = drizzle(pool, { schema, casing: "snake_case" });

export type Database = typeof db;

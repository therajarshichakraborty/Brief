import type { SyncRun, SyncTrigger } from "@news-aggrigator/contracts";
import { waitUntil } from "@vercel/functions";
import { and, desc, eq, lt } from "drizzle-orm";
import { db } from "../../db/client";
import { type SyncRunRow, syncRuns } from "../../db/schema";
import { runIngestion } from "../../ingestion/pipeline";
import { logger } from "../../lib/logger";

const STALE_AFTER_MS = 60 * 60 * 1000;
// A run still "running" after this long belonged to a process that died (common on serverless).
const ABANDONED_AFTER_MS = 15 * 60 * 1000;

interface ActiveSync {
  run: SyncRunRow;
  done: Promise<void>;
}

let activeSync: Promise<ActiveSync> | null = null;

export function toSyncRunDto(row: SyncRunRow): SyncRun {
  return {
    id: row.id,
    trigger: row.trigger,
    status: row.status,
    articlesAdded: row.articlesAdded,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
  };
}

async function execute(run: SyncRunRow): Promise<void> {
  const log = logger.child({ syncRunId: run.id, trigger: run.trigger });
  log.info("Sync started");

  try {
    const result = await runIngestion();
    await db
      .update(syncRuns)
      .set({ status: "succeeded", articlesAdded: result.articlesAdded, finishedAt: new Date() })
      .where(eq(syncRuns.id, run.id));
    log.info(result, "Sync finished");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await db
      .update(syncRuns)
      .set({ status: "failed", error: message, finishedAt: new Date() })
      .where(eq(syncRuns.id, run.id));
    log.error({ err: error }, "Sync failed");
  }
}

async function failAbandonedRuns(): Promise<void> {
  await db
    .update(syncRuns)
    .set({ status: "failed", error: "Abandoned: run did not finish in time", finishedAt: new Date() })
    .where(and(eq(syncRuns.status, "running"), lt(syncRuns.startedAt, new Date(Date.now() - ABANDONED_AFTER_MS))));
}

async function launch(trigger: SyncTrigger): Promise<ActiveSync> {
  // Other instances (e.g. separate serverless functions) don't share memory, so the DB is the lock.
  await failAbandonedRuns();
  const [running] = await db.select().from(syncRuns).where(eq(syncRuns.status, "running")).limit(1);
  if (running) return { run: running, done: Promise.resolve() };

  const [run] = await db.insert(syncRuns).values({ trigger }).returning();
  if (!run) throw new Error("Failed to record sync run");

  const done = execute(run).finally(() => {
    activeSync = null;
  });
  return { run, done };
}

function acquire(trigger: SyncTrigger): Promise<ActiveSync> {
  activeSync ??= launch(trigger).catch((error: unknown) => {
    activeSync = null;
    throw error;
  });
  return activeSync;
}

/** Starts a sync in the background and returns its run record immediately. */
export async function startSync(trigger: SyncTrigger): Promise<SyncRunRow> {
  const { run, done } = await acquire(trigger);
  // Keeps the serverless function alive until the sync finishes; no-op on a long-running server.
  waitUntil(done);
  return run;
}

/** Runs a sync to completion (used by the cron endpoint) and returns the final run record. */
export async function runSync(trigger: SyncTrigger): Promise<SyncRunRow> {
  const { run, done } = await acquire(trigger);
  await done;
  const [finished] = await db.select().from(syncRuns).where(eq(syncRuns.id, run.id)).limit(1);
  return finished ?? run;
}

export async function getLatestSync(): Promise<SyncRunRow | null> {
  const [run] = await db.select().from(syncRuns).orderBy(desc(syncRuns.startedAt)).limit(1);
  return run ?? null;
}

export async function failInterruptedRuns(): Promise<void> {
  await db
    .update(syncRuns)
    .set({ status: "failed", error: "Interrupted by server shutdown", finishedAt: new Date() })
    .where(eq(syncRuns.status, "running"));
}

export async function syncIfStale(): Promise<void> {
  const [lastSuccess] = await db
    .select({ finishedAt: syncRuns.finishedAt })
    .from(syncRuns)
    .where(eq(syncRuns.status, "succeeded"))
    .orderBy(desc(syncRuns.startedAt))
    .limit(1);

  const finishedAt = lastSuccess?.finishedAt?.getTime() ?? 0;
  if (Date.now() - finishedAt > STALE_AFTER_MS) await startSync("scheduled");
}

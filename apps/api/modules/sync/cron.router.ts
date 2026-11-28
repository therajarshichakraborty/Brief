import { timingSafeEqual } from "node:crypto";
import { env } from "@news-aggrigator/env";
import { Router } from "express";
import { runSync, toSyncRunDto } from "./sync.service";

function isAuthorized(header: string | undefined): boolean {
  if (!env.CRON_SECRET || !header) return false;
  const expected = Buffer.from(`Bearer ${env.CRON_SECRET}`);
  const actual = Buffer.from(header);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const cronRouter = Router();

// Invoked by Vercel Cron, which sends `Authorization: Bearer <CRON_SECRET>`.
cronRouter.get("/sync", async (req, res) => {
  if (!isAuthorized(req.get("authorization"))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const run = await runSync("scheduled");
  res.json(toSyncRunDto(run));
});

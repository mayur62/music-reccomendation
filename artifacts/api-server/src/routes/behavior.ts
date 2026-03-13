import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { historyTable, songsTable } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { UpdateProgressBody, UpdateProgressResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function getBehavior(playPercentage: number): "skip" | "partial_listen" | "full_listen" | "playing" {
  if (playPercentage <= 0.20) return "skip";
  if (playPercentage >= 0.90) return "full_listen";
  if (playPercentage >= 0.30 && playPercentage <= 0.60) return "partial_listen";
  return "playing";
}

router.post("/progress", async (req, res) => {
  try {
    const body = UpdateProgressBody.parse(req.body);
    const playPercentage = Math.min(1, body.playTimeMs / body.durationMs);
    const behavior = getBehavior(playPercentage);
    const sessionId = body.sessionId ?? "anonymous";

    const existing = await db
      .select()
      .from(historyTable)
      .where(
        and(
          eq(historyTable.sessionId, sessionId),
          eq(historyTable.songId, body.songId)
        )
      )
      .orderBy(desc(historyTable.playedAt))
      .limit(1);

    if (existing.length > 0) {
      if (playPercentage > existing[0].playPercentage) {
        await db
          .update(historyTable)
          .set({ playPercentage })
          .where(eq(historyTable.id, existing[0].id));
      }
    } else {
      await db.insert(historyTable).values({
        sessionId,
        songId: body.songId,
        playPercentage,
      });
    }

    const response = UpdateProgressResponse.parse({
      behavior,
      playPercentage,
    });

    res.json(response);
  } catch (error) {
    console.error("Progress error:", error);
    res.status(500).json({ error: "Progress update failed" });
  }
});

export default router;

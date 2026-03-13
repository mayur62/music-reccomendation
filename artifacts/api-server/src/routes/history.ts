import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { historyTable, songsTable, likedSongsTable } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";
import {
  GetHistoryQueryParams,
  GetHistoryResponse,
  GetLikedSongsQueryParams,
  GetLikedSongsResponse,
  LikeSongBody,
  LikeSongResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/history", async (req, res) => {
  try {
    const query = GetHistoryQueryParams.parse(req.query);
    const sessionId = query.sessionId ?? "anonymous";
    const limit = query.limit ?? 20;

    const rows = await db
      .select({
        song: songsTable,
        playPercentage: historyTable.playPercentage,
        playedAt: historyTable.playedAt,
      })
      .from(historyTable)
      .innerJoin(songsTable, eq(historyTable.songId, songsTable.id))
      .where(eq(historyTable.sessionId, sessionId))
      .orderBy(desc(historyTable.playedAt))
      .limit(limit);

    const response = GetHistoryResponse.parse({
      songs: rows.map(row => ({
        song: {
          id: row.song.id,
          itunesId: row.song.itunesId,
          title: row.song.title,
          artist: row.song.artist,
          genre: row.song.genre,
          emotion: row.song.emotion,
          artworkUrl: row.song.artworkUrl,
          previewUrl: row.song.previewUrl,
          durationMs: row.song.durationMs,
          similarityScore: null,
        },
        playPercentage: row.playPercentage,
        playedAt: row.playedAt.toISOString(),
      })),
    });

    res.json(response);
  } catch (error) {
    console.error("History error:", error);
    res.status(500).json({ error: "Failed to get history" });
  }
});

router.get("/liked", async (req, res) => {
  try {
    const query = GetLikedSongsQueryParams.parse(req.query);
    const sessionId = query.sessionId ?? "anonymous";

    const rows = await db
      .select({ song: songsTable })
      .from(likedSongsTable)
      .innerJoin(songsTable, eq(likedSongsTable.songId, songsTable.id))
      .where(eq(likedSongsTable.sessionId, sessionId))
      .orderBy(desc(likedSongsTable.likedAt));

    const response = GetLikedSongsResponse.parse({
      songs: rows.map(row => ({
        id: row.song.id,
        itunesId: row.song.itunesId,
        title: row.song.title,
        artist: row.song.artist,
        genre: row.song.genre,
        emotion: row.song.emotion,
        artworkUrl: row.song.artworkUrl,
        previewUrl: row.song.previewUrl,
        durationMs: row.song.durationMs,
        similarityScore: null,
      })),
    });

    res.json(response);
  } catch (error) {
    console.error("Liked error:", error);
    res.status(500).json({ error: "Failed to get liked songs" });
  }
});

router.post("/liked", async (req, res) => {
  try {
    const body = LikeSongBody.parse(req.body);
    const sessionId = body.sessionId ?? "anonymous";

    const existing = await db
      .select()
      .from(likedSongsTable)
      .where(
        and(
          eq(likedSongsTable.sessionId, sessionId),
          eq(likedSongsTable.songId, body.songId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .delete(likedSongsTable)
        .where(
          and(
            eq(likedSongsTable.sessionId, sessionId),
            eq(likedSongsTable.songId, body.songId)
          )
        );

      res.json(LikeSongResponse.parse({ liked: false }));
    } else {
      await db.insert(likedSongsTable).values({
        sessionId,
        songId: body.songId,
      });

      res.json(LikeSongResponse.parse({ liked: true }));
    }
  } catch (error) {
    console.error("Like error:", error);
    res.status(500).json({ error: "Failed to like song" });
  }
});

export default router;

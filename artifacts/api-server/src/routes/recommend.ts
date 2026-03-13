import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { songsTable } from "@workspace/db/schema";
import { eq, inArray, notInArray, sql } from "drizzle-orm";
import { GetRecommendationsBody, GetRecommendationsResponse } from "@workspace/api-zod";
import { searchItunes } from "../lib/itunes.js";
import { getNextEmotionForBehavior, getItunesTermForEmotion, type Emotion } from "../lib/emotion.js";

const router: IRouter = Router();

async function ensureSongsForEmotion(emotion: Emotion, excludeIds: number[] = []): Promise<any[]> {
  const condition = excludeIds.length > 0
    ? sql`emotion = ${emotion} AND id NOT IN (${sql.join(excludeIds.map(id => sql`${id}`), sql`, `)})`
    : sql`emotion = ${emotion}`;

  const existing = await db
    .select()
    .from(songsTable)
    .where(eq(songsTable.emotion, emotion))
    .limit(30);

  const available = existing.filter(s => !excludeIds.includes(s.id));

  if (available.length >= 10) {
    return shuffleArray(available).slice(0, 15);
  }

  const term = getItunesTermForEmotion(emotion);
  try {
    const fetched = await searchItunes(term, 20);
    const savedSongs = [];

    for (const song of fetched) {
      const existing2 = await db
        .select()
        .from(songsTable)
        .where(eq(songsTable.itunesId, song.itunesId))
        .limit(1);

      if (existing2.length > 0) {
        savedSongs.push(existing2[0]);
      } else {
        const inserted = await db
          .insert(songsTable)
          .values({
            itunesId: song.itunesId,
            title: song.title,
            artist: song.artist,
            genre: song.genre,
            emotion: song.emotion,
            artworkUrl: song.artworkUrl,
            previewUrl: song.previewUrl,
            durationMs: song.durationMs,
          })
          .returning();
        if (inserted.length > 0) {
          savedSongs.push(inserted[0]);
        }
      }
    }

    const all = [...available, ...savedSongs.filter(s => !excludeIds.includes(s.id))];
    return shuffleArray(all).slice(0, 15);
  } catch (err) {
    return shuffleArray(available).slice(0, 15);
  }
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

router.post("/recommend", async (req, res) => {
  try {
    const body = GetRecommendationsBody.parse(req.body);
    const excludeIds = body.excludeSongIds ?? [];

    let targetEmotion: Emotion = (body.emotion as Emotion) ?? "happy";
    let reason = "Based on your mood";

    if (body.behavior && body.emotion) {
      targetEmotion = getNextEmotionForBehavior(body.emotion as Emotion, body.behavior);

      if (body.behavior === "full_listen") {
        reason = "Because you loved that song";
      } else if (body.behavior === "partial_listen") {
        reason = "Similar songs you might enjoy";
      } else if (body.behavior === "skip") {
        reason = `Switching to ${targetEmotion} songs`;
      }
    } else if (!body.emotion) {
      const randomEmotions: Emotion[] = ["happy", "excited", "calm"];
      targetEmotion = randomEmotions[Math.floor(Math.random() * randomEmotions.length)];
      reason = "Discover new music";
    }

    let songs = await ensureSongsForEmotion(targetEmotion, excludeIds);

    if (songs.length === 0) {
      songs = await ensureSongsForEmotion("happy", excludeIds);
      reason = "Top picks for you";
    }

    const response = GetRecommendationsResponse.parse({
      songs: songs.map((s, i) => ({
        id: s.id,
        itunesId: s.itunesId,
        title: s.title,
        artist: s.artist,
        genre: s.genre,
        emotion: s.emotion,
        artworkUrl: s.artworkUrl,
        previewUrl: s.previewUrl,
        durationMs: s.durationMs,
        similarityScore: 1 - i * 0.05,
      })),
      emotion: targetEmotion,
      reason,
    });

    res.json(response);
  } catch (error) {
    console.error("Recommend error:", error);
    res.status(500).json({ error: "Recommendation failed" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { songsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { SearchSongsQueryParams, SearchSongsResponse } from "@workspace/api-zod";
import { searchItunes } from "../lib/itunes.js";
import { detectEmotionFromSong } from "../lib/emotion.js";

const router: IRouter = Router();

router.get("/search", async (req, res) => {
  try {
    const query = SearchSongsQueryParams.parse(req.query);
    const songs = await searchItunes(query.term, query.limit ?? 20);

    const savedSongs = [];
    for (const song of songs) {
      const existing = await db
        .select()
        .from(songsTable)
        .where(eq(songsTable.itunesId, song.itunesId))
        .limit(1);

      if (existing.length > 0) {
        savedSongs.push(existing[0]);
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
        savedSongs.push(inserted[0]);
      }
    }

    const seedEmotion = songs.length > 0
      ? detectEmotionFromSong(songs[0].title, songs[0].genre, songs[0].artist)
      : "neutral";

    const response = SearchSongsResponse.parse({
      songs: savedSongs.map(s => ({
        id: s.id,
        itunesId: s.itunesId,
        title: s.title,
        artist: s.artist,
        genre: s.genre,
        emotion: s.emotion,
        artworkUrl: s.artworkUrl,
        previewUrl: s.previewUrl,
        durationMs: s.durationMs,
        similarityScore: null,
      })),
      emotion: seedEmotion,
    });

    res.json(response);
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
});

export default router;

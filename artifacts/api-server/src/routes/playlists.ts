import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { playlistsTable, playlistSongsTable, songsTable } from "@workspace/db/schema";
import { eq, and, desc, count } from "drizzle-orm";
import {
  GetPlaylistsQueryParams,
  GetPlaylistsResponse,
  CreatePlaylistBody,
  CreatePlaylistResponse,
  AddSongToPlaylistParams,
  AddSongToPlaylistBody,
  AddSongToPlaylistResponse,
  RemoveSongFromPlaylistParams,
  RemoveSongFromPlaylistBody,
  RemoveSongFromPlaylistResponse,
  GetPlaylistParams,
  GetPlaylistResponse,
  DeletePlaylistParams,
  DeletePlaylistResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function countPlaylistSongs(playlistId: number): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(playlistSongsTable)
    .where(eq(playlistSongsTable.playlistId, playlistId));
  return result[0]?.count ?? 0;
}

router.get("/playlists", async (req, res) => {
  try {
    const query = GetPlaylistsQueryParams.parse(req.query);
    const sessionId = query.sessionId ?? "anonymous";

    const playlists = await db
      .select()
      .from(playlistsTable)
      .where(eq(playlistsTable.sessionId, sessionId))
      .orderBy(desc(playlistsTable.createdAt));

    const playlistsWithCount = await Promise.all(
      playlists.map(async p => ({
        id: p.id,
        name: p.name,
        songCount: await countPlaylistSongs(p.id),
        createdAt: p.createdAt.toISOString(),
      }))
    );

    res.json(GetPlaylistsResponse.parse({ playlists: playlistsWithCount }));
  } catch (error) {
    console.error("Get playlists error:", error);
    res.status(500).json({ error: "Failed to get playlists" });
  }
});

router.post("/playlists", async (req, res) => {
  try {
    const body = CreatePlaylistBody.parse(req.body);
    const sessionId = body.sessionId ?? "anonymous";

    const [playlist] = await db
      .insert(playlistsTable)
      .values({ name: body.name, sessionId })
      .returning();

    res.json(CreatePlaylistResponse.parse({
      playlist: {
        id: playlist.id,
        name: playlist.name,
        songCount: 0,
        createdAt: playlist.createdAt.toISOString(),
      },
      success: true,
    }));
  } catch (error) {
    console.error("Create playlist error:", error);
    res.status(500).json({ error: "Failed to create playlist" });
  }
});

router.get("/playlists/:playlistId", async (req, res) => {
  try {
    const { playlistId } = GetPlaylistParams.parse(req.params);

    const [playlist] = await db
      .select()
      .from(playlistsTable)
      .where(eq(playlistsTable.id, playlistId))
      .limit(1);

    if (!playlist) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    const songRows = await db
      .select({ song: songsTable })
      .from(playlistSongsTable)
      .innerJoin(songsTable, eq(playlistSongsTable.songId, songsTable.id))
      .where(eq(playlistSongsTable.playlistId, playlistId));

    res.json(GetPlaylistResponse.parse({
      playlist: {
        id: playlist.id,
        name: playlist.name,
        songCount: songRows.length,
        createdAt: playlist.createdAt.toISOString(),
      },
      songs: songRows.map(row => ({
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
    }));
  } catch (error) {
    console.error("Get playlist error:", error);
    res.status(500).json({ error: "Failed to get playlist" });
  }
});

router.delete("/playlists/:playlistId", async (req, res) => {
  try {
    const { playlistId } = DeletePlaylistParams.parse(req.params);

    await db.delete(playlistSongsTable).where(eq(playlistSongsTable.playlistId, playlistId));
    await db.delete(playlistsTable).where(eq(playlistsTable.id, playlistId));

    res.json(DeletePlaylistResponse.parse({ success: true }));
  } catch (error) {
    console.error("Delete playlist error:", error);
    res.status(500).json({ error: "Failed to delete playlist" });
  }
});

router.post("/playlists/:playlistId/songs", async (req, res) => {
  try {
    const { playlistId } = AddSongToPlaylistParams.parse(req.params);
    const body = AddSongToPlaylistBody.parse(req.body);

    const existing = await db
      .select()
      .from(playlistSongsTable)
      .where(
        and(
          eq(playlistSongsTable.playlistId, playlistId),
          eq(playlistSongsTable.songId, body.songId)
        )
      )
      .limit(1);

    if (existing.length === 0) {
      await db.insert(playlistSongsTable).values({
        playlistId,
        songId: body.songId,
      });
    }

    const [playlist] = await db
      .select()
      .from(playlistsTable)
      .where(eq(playlistsTable.id, playlistId))
      .limit(1);

    const songCount = await countPlaylistSongs(playlistId);

    res.json(AddSongToPlaylistResponse.parse({
      playlist: {
        id: playlist.id,
        name: playlist.name,
        songCount,
        createdAt: playlist.createdAt.toISOString(),
      },
      success: true,
    }));
  } catch (error) {
    console.error("Add song to playlist error:", error);
    res.status(500).json({ error: "Failed to add song to playlist" });
  }
});

router.delete("/playlists/:playlistId/songs", async (req, res) => {
  try {
    const { playlistId } = RemoveSongFromPlaylistParams.parse(req.params);
    const body = RemoveSongFromPlaylistBody.parse(req.body);

    await db
      .delete(playlistSongsTable)
      .where(
        and(
          eq(playlistSongsTable.playlistId, playlistId),
          eq(playlistSongsTable.songId, body.songId)
        )
      );

    const [playlist] = await db
      .select()
      .from(playlistsTable)
      .where(eq(playlistsTable.id, playlistId))
      .limit(1);

    const songCount = await countPlaylistSongs(playlistId);

    res.json(RemoveSongFromPlaylistResponse.parse({
      playlist: {
        id: playlist.id,
        name: playlist.name,
        songCount,
        createdAt: playlist.createdAt.toISOString(),
      },
      success: true,
    }));
  } catch (error) {
    console.error("Remove song error:", error);
    res.status(500).json({ error: "Failed to remove song" });
  }
});

export default router;

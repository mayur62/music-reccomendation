import { pgTable, text, integer, primaryKey, timestamp } from "drizzle-orm/pg-core";
import { songsTable } from "./songs";

export const likedSongsTable = pgTable("liked_songs", {
  sessionId: text("session_id").notNull(),
  songId: integer("song_id").notNull().references(() => songsTable.id),
  likedAt: timestamp("liked_at").notNull().defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.sessionId, table.songId] }),
}));

export type LikedSong = typeof likedSongsTable.$inferSelect;

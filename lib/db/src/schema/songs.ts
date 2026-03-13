import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const songsTable = pgTable("songs", {
  id: serial("id").primaryKey(),
  itunesId: integer("itunes_id").notNull().unique(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  genre: text("genre").notNull().default("Pop"),
  emotion: text("emotion").notNull().default("happy"),
  artworkUrl: text("artwork_url").notNull().default(""),
  previewUrl: text("preview_url"),
  durationMs: integer("duration_ms").notNull().default(30000),
});

export const insertSongSchema = createInsertSchema(songsTable).omit({ id: true });
export type InsertSong = z.infer<typeof insertSongSchema>;
export type Song = typeof songsTable.$inferSelect;

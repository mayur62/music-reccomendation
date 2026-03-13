import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { songsTable } from "./songs";

export const historyTable = pgTable("history", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  songId: integer("song_id").notNull().references(() => songsTable.id),
  playPercentage: real("play_percentage").notNull().default(0),
  playedAt: timestamp("played_at").notNull().defaultNow(),
});

export const insertHistorySchema = createInsertSchema(historyTable).omit({ id: true });
export type InsertHistory = z.infer<typeof insertHistorySchema>;
export type History = typeof historyTable.$inferSelect;

import { pgTable, serial, text, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";

export const projectRequests = pgTable("project_requests", {
  id: serial("id").primaryKey(),
  referenceCode: text("reference_code").notNull().unique(),
  referenceSlug: text("reference_slug"),
  service: text("service").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  budget: text("budget"),
  timeline: text("timeline"),
  brief: text("brief").notNull(),
  inspiration: text("inspiration"),
  motionPreferences: jsonb("motion_preferences").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const savedExperiences = pgTable(
  "saved_experiences",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("saved_session_slug_idx").on(table.sessionId, table.slug)],
);

export type ProjectRequestRow = typeof projectRequests.$inferSelect;

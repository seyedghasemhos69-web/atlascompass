import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Guide Management (Capability-003).
//
// A Guide is a reusable healthcare knowledge object (e.g. "How OPD
// Registration Works"). Guides carry no hospital-specific content — the
// many-to-many relationship to hospitals lives in hospital-guides.ts so a
// single guide can be referenced from many hospital pages without
// duplicating content.
export const guidesTable = pgTable("guides", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  // Plain text / markdown-ready content. No rich text editor or media
  // uploads in this capability — a simple textarea produces this value.
  content: text("content").notNull(),
  category: text("category").notNull(),
  // "draft" | "published" — validated at the API layer (see
  // lib/api-spec/openapi.yaml Guide/GuideInput schemas). Kept as plain text
  // here, consistent with the rest of this schema, rather than a DB enum.
  status: text("status").notNull().default("draft"),
  // Verification fields — matches the pattern established in ATLAS-011.
  // `verified` was absent from the original schema (ATLAS-003 predated the
  // verification pattern); added in ATLAS-011 M1 to enable cadence tracking.
  verified: boolean("verified").notNull().default(false),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  // Evidence tracking — ATLAS-012 Milestone B.
  sourceId: integer("source_id"),
  evidenceNote: text("evidence_note"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertGuideSchema = createInsertSchema(guidesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateGuideSchema = createUpdateSchema(guidesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertGuide = z.infer<typeof insertGuideSchema>;
export type UpdateGuide = z.infer<typeof updateGuideSchema>;
export type Guide = typeof guidesTable.$inferSelect;

// TODO(Capability-004+): once real content authoring needs exist (rich
// text, images, structured data/SEO blocks), extend this entity rather
// than inventing a parallel "guide content" table.

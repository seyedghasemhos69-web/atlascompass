import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hospitalsTable } from "./hospitals";

// Evidence & Source Management (ATLAS-012).
//
// One source library per hospital. Sources are named, typed pointers
// (URL, phone, in-person desk) that a human editor used when verifying
// entity data. Sources are never hard-deleted — mark inactive (`active: false`)
// when a URL moves or a phone number changes, then create a new source.
//
// Source `type` is constrained to five values enforced at the API layer (Zod),
// not a Postgres CHECK constraint — consistent with how status and other
// enum-like fields are handled in this codebase.
export const hospitalSourcesTable = pgTable("hospital_sources", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id")
    .notNull()
    .references(() => hospitalsTable.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  type: text("type").notNull(),
  urlOrContact: text("url_or_contact"),
  // For official-website and govt-portal types, url_or_contact is expected
  // to be a valid URL. This is not enforced at the DB layer — enforced at UI
  // level only for now. A future AI change-detection capability will rely on
  // valid URLs for website-type sources.
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertHospitalSourceSchema = createInsertSchema(hospitalSourcesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const updateHospitalSourceSchema = createUpdateSchema(hospitalSourcesTable).omit({
  id: true,
  hospitalId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertHospitalSource = z.infer<typeof insertHospitalSourceSchema>;
export type UpdateHospitalSource = z.infer<typeof updateHospitalSourceSchema>;
export type HospitalSource = typeof hospitalSourcesTable.$inferSelect;

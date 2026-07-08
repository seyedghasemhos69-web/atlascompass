import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Hospital Management (Capability-001).
//
// Stable, relatively-static hospital information only. Fast-changing
// operational data (OPD timings, departments, doctors) belongs to separate
// entities that will be introduced by later capabilities — do not add those
// fields here.
export const hospitalsTable = pgTable("hospitals", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  hospitalType: text("hospital_type").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  country: text("country").notNull(),
  address: text("address").notNull(),
  phone: text("phone"),
  website: text("website"),
  emergencyAvailable: boolean("emergency_available").notNull().default(false),
  verified: boolean("verified").notNull().default(false),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  // Evidence tracking — ATLAS-012 Milestone B. No .references() here to
  // avoid a circular import: hospital-sources.ts already imports this table.
  // The FK (source_id → hospital_sources.id ON DELETE RESTRICT) is enforced
  // at the DB level via direct DDL.
  sourceId: integer("source_id"),
  evidenceNote: text("evidence_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertHospitalSchema = createInsertSchema(hospitalsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateHospitalSchema = createUpdateSchema(hospitalsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type UpdateHospital = z.infer<typeof updateHospitalSchema>;
export type Hospital = typeof hospitalsTable.$inferSelect;

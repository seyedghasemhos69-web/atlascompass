import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Facility Management (Capability-005, ATLAS-005).
//
// Facilities are canonical, reusable hospital capabilities (e.g.
// "Emergency", "Blood Bank", "Pharmacy", "ICU", "Parking") — they are NOT
// owned by a hospital and carry no hospital-specific content. A facility is
// written once and referenced by many hospitals via the
// hospital_facilities many-to-many join table (see hospital-facilities.ts).
// Do not add a hospitalId column here and do not create duplicate facility
// rows per hospital.
//
// Facilities are stable hospital capabilities, not diagnostic/therapeutic
// procedures (MRI, CT Scan, Ultrasound, Dialysis, Endoscopy, etc.) — those
// belong to a future, separate Procedure/Service entity. Do not add
// procedure-like facilities here.
export const facilitiesTable = pgTable("facilities", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  overview: text("overview").notNull(),
  // Generic, reusable information about the facility (e.g. what it is, who
  // can use it, what to expect). Intentionally NOT hospital-specific
  // availability/timing data — that stays out of this canonical entity, the
  // same way Department content stays out of per-hospital specifics.
  patientInformation: text("patient_information").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  status: text("status").notNull().default("draft"),
  verified: boolean("verified").notNull().default(false),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  // Evidence tracking — ATLAS-012 Milestone B.
  sourceId: integer("source_id"),
  evidenceNote: text("evidence_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertFacilitySchema = createInsertSchema(facilitiesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateFacilitySchema = createUpdateSchema(facilitiesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertFacility = z.infer<typeof insertFacilitySchema>;
export type UpdateFacility = z.infer<typeof updateFacilitySchema>;
export type Facility = typeof facilitiesTable.$inferSelect;

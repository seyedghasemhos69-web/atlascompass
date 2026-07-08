import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Department Management (Capability-004, ATLAS-004).
//
// Departments are canonical, reusable healthcare specialties (e.g.
// "Cardiology") — they are NOT owned by a hospital and carry no
// hospital-specific content. A department is written once and referenced by
// many hospitals via the hospital_departments many-to-many join table (see
// hospital-departments.ts). Do not add a hospitalId column here and do not
// create duplicate department rows per hospital.
export const departmentsTable = pgTable("departments", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  overview: text("overview").notNull(),
  whatItTreats: text("what_it_treats").notNull(),
  commonSymptoms: text("common_symptoms").notNull(),
  whenToVisit: text("when_to_visit").notNull(),
  commonProcedures: text("common_procedures").notNull(),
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

export const insertDepartmentSchema = createInsertSchema(departmentsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateDepartmentSchema = createUpdateSchema(departmentsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type UpdateDepartment = z.infer<typeof updateDepartmentSchema>;
export type Department = typeof departmentsTable.$inferSelect;

import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hospitalsTable } from "./hospitals";
import { departmentsTable } from "./departments";
import { doctorAffiliationsTable } from "./doctor-affiliations";

// OPD Schedule Management (Capability-009, ATLAS-009).
//
// Domain model approved in docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md.
// An OPD Schedule represents one schedule context — "Cardiology OPD at
// Hospital A" (department-only, no doctor) or "Dr. Sharma's Cardiology OPD
// at Hospital A" (doctor-specific) — NOT a single day/time entry. It
// attaches to Hospital directly (required) so department-only schedules
// (no doctor at all) are always expressible, with Department and Doctor
// Affiliation as independent optional refinements on top.
//
// Do NOT require doctorAffiliationId to reach a hospital/department — that
// would make pure department-level schedules (no specific doctor listed)
// inexpressible. Do NOT add day/time columns here; see
// opd-schedule-slots.ts for why slots are a separate child table.
export const opdSchedulesTable = pgTable("opd_schedules", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  hospitalId: integer("hospital_id")
    .notNull()
    .references(() => hospitalsTable.id, { onDelete: "cascade" }),
  // Optional: some hospitals in Atlas have no granular department listing,
  // and a doctor-specific schedule may not need one repeated here.
  departmentId: integer("department_id").references(() => departmentsTable.id, {
    onDelete: "set null",
  }),
  // Optional: present only for doctor-specific schedules (Type B). Absent
  // for pure department-level schedules (Type A). At least one of
  // departmentId/doctorAffiliationId must be set — enforced in the API
  // layer (validators/routes), not the database, matching how this
  // codebase keeps cross-field rules out of the schema layer.
  doctorAffiliationId: integer("doctor_affiliation_id").references(
    () => doctorAffiliationsTable.id,
    { onDelete: "cascade" },
  ),
  title: text("title").notNull(),
  registrationRequired: boolean("registration_required").notNull().default(false),
  onlineRegistrationAvailable: boolean("online_registration_available").notNull().default(false),
  notes: text("notes"),
  status: text("status").notNull().default("draft"),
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

export const insertOpdScheduleSchema = createInsertSchema(opdSchedulesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateOpdScheduleSchema = createUpdateSchema(opdSchedulesTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOpdSchedule = z.infer<typeof insertOpdScheduleSchema>;
export type UpdateOpdSchedule = z.infer<typeof updateOpdScheduleSchema>;
export type OpdSchedule = typeof opdSchedulesTable.$inferSelect;

// Out of scope for Capability-009 (see docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md):
// appointment booking, patient queue/token numbers, live availability,
// holiday overrides, doctor leave, weekly rotation/calendar recurrence, and
// notifications. Do not add these fields here.

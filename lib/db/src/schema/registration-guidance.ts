import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hospitalsTable } from "./hospitals";
import { opdSchedulesTable } from "./opd-schedules";

// Registration Guidance Management (Capability-010, ATLAS-010).
//
// Domain model approved in
// docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md. A
// Registration Guidance row describes how patients register for care, and
// attaches to exactly one owner: either a Hospital (the general/default
// case) or a specific OPD Schedule (an override for that one schedule
// context) — never both, never neither. There is no Department-level
// attachment point: department-specific variation is already fully
// expressible by attaching to a department-only OPD Schedule (see
// ATLAS-009 Type A), so a third ownership level would duplicate a
// granularity OPD Schedule already provides.
//
// Resolution at read time is whole-row precedence, not field-level
// merging: an OPD Schedule's own Registration Guidance row (if any) is
// shown in full; otherwise its hospital's row is shown in full. This rule
// lives in the atlas-next data layer (lib/registration-guidance.ts), not
// here.
//
// "Exactly one of hospitalId/opdScheduleId" is enforced in the API layer
// (validators/routes), not the database — matching how OPD Schedule
// enforces its own "at least one of department/doctorAffiliation" rule
// outside the database.
//
// Reconciliation with existing OPD Schedule fields (see ATLAS-010 design
// doc Section 4/14): `opd_schedules.registrationRequired`,
// `onlineRegistrationAvailable`, and `notes` (from ATLAS-009) are
// DELIBERATELY KEPT, not removed or migrated. They remain a lightweight,
// always-present "quick glance" summary directly on the schedule row;
// Registration Guidance is the richer, authoritative detailed record when
// one exists for that schedule (or its hospital fallback). Do not delete
// those OPD Schedule fields as part of this or a future capability without
// a fresh design decision.
export const registrationGuidanceTable = pgTable("registration_guidance", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").references(() => hospitalsTable.id, {
    onDelete: "cascade",
  }),
  opdScheduleId: integer("opd_schedule_id").references(() => opdSchedulesTable.id, {
    onDelete: "cascade",
  }),
  registrationTiming: text("registration_timing").notNull(),
  counterLocation: text("counter_location"),
  walkInAllowed: boolean("walk_in_allowed").notNull().default(true),
  onlineRegistrationAvailable: boolean("online_registration_available").notNull().default(false),
  onlinePortalUrl: text("online_portal_url"),
  documentsRequired: text("documents_required"),
  firstVisitInstructions: text("first_visit_instructions"),
  followUpVisitInstructions: text("follow_up_visit_instructions"),
  patientTips: text("patient_tips"),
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

export const insertRegistrationGuidanceSchema = createInsertSchema(registrationGuidanceTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const updateRegistrationGuidanceSchema = createUpdateSchema(registrationGuidanceTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRegistrationGuidance = z.infer<typeof insertRegistrationGuidanceSchema>;
export type UpdateRegistrationGuidance = z.infer<typeof updateRegistrationGuidanceSchema>;
export type RegistrationGuidance = typeof registrationGuidanceTable.$inferSelect;

// Out of scope for Capability-010 (see
// docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md Section 6):
// live token numbers/queue position, appointment booking, payment,
// notifications, insurance verification, and patient login/auth. Do not
// add these fields here.

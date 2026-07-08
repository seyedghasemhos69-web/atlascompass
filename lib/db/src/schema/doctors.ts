import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Doctor Management (Capability-008, ATLAS-008).
//
// A Doctor is a canonical, standalone entity — NOT owned by a Hospital and
// NOT owned by a Department. A doctor's core identity (name, credentials,
// specialization, bio) does not change depending on where they currently
// practice. One person = one Doctor row, no duplicates per hospital.
//
// The doctor's practice context (which hospital, which department,
// designation there, whether it is their primary affiliation) is modeled
// separately as a first-class join entity in doctor-affiliations.ts, not as
// columns here. Do not add hospitalId/departmentId columns to this table.
export const doctorsTable = pgTable("doctors", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  qualification: text("qualification").notNull(),
  // General/default designation for this doctor (e.g. "Senior Consultant").
  // A given affiliation may carry its own hospital-specific designation
  // that overrides this for display on that hospital's context — see
  // doctor-affiliations.ts.
  designation: text("designation").notNull(),
  shortBio: text("short_bio").notNull(),
  // Comma-separated free text (e.g. "English, Hindi, Tamil"), consistent
  // with how other list-like fields (commonProcedures, whatItTreats) are
  // stored as plain text elsewhere in this schema — no array/jsonb column.
  languages: text("languages").notNull(),
  experienceYears: integer("experience_years").notNull(),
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

export const insertDoctorSchema = createInsertSchema(doctorsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateDoctorSchema = createUpdateSchema(doctorsTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type UpdateDoctor = z.infer<typeof updateDoctorSchema>;
export type Doctor = typeof doctorsTable.$inferSelect;

// Out of scope for Capability-008 (see ATLAS-008-DOCTOR-DOMAIN-DESIGN.md):
// OPD schedules, appointment booking, patient ratings/reviews, consultation
// fees, phone numbers, email addresses, and any other frequently-changing
// operational data. Do not add these fields here.

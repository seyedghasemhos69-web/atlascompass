import { boolean, integer, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";
import { createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { doctorsTable } from "./doctors";
import { hospitalsTable } from "./hospitals";
import { departmentsTable } from "./departments";

// Doctor Affiliations (Capability-008, ATLAS-008).
//
// A Doctor may practice at multiple hospitals, and the department they
// practice in may differ per hospital. This is modeled as a single
// first-class ternary join (doctor + hospital + optional department)
// rather than two independent many-to-many tables, because a doctor's
// department context is only meaningful in combination with a specific
// hospital (e.g. Cardiology at Hospital A, General Medicine at Hospital
// B) — see docs/ATLAS-008-DOCTOR-DOMAIN-DESIGN.md for the full rationale.
//
// This table is also the intended attachment point for future OPD
// Schedule / Appointment Navigation capabilities — a schedule belongs to
// "this doctor, at this hospital, in this department," which is exactly
// what one affiliation row represents. Do not attach schedule data to the
// Doctor entity directly.
export const doctorAffiliationsTable = pgTable(
  "doctor_affiliations",
  {
    id: serial("id").primaryKey(),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctorsTable.id, { onDelete: "cascade" }),
    hospitalId: integer("hospital_id")
      .notNull()
      .references(() => hospitalsTable.id, { onDelete: "cascade" }),
    // Optional: not every hospital in Atlas has granular department
    // listings, and a doctor should still be affiliatable without one.
    departmentId: integer("department_id").references(() => departmentsTable.id, {
      onDelete: "set null",
    }),
    // Hospital-specific designation (e.g. "Visiting Consultant" at one
    // hospital vs. "Head of Department" at another). Independent of
    // doctorsTable.designation, which is the doctor's general/default
    // title.
    designation: text("designation").notNull(),
    // Marks which single affiliation is the canonical one to display by
    // default (e.g. on the doctor's public page header). Purely
    // presentational — does not change the meaning of any other
    // affiliation row.
    isPrimary: boolean("is_primary").notNull().default(false),
    // Verification fields — added in ATLAS-011 M1. Affiliations were missing
    // these entirely from the original ATLAS-008 schema. Cadence: 90 days
    // (the most patient-critical information Atlas carries — a stale
    // affiliation sends a patient to the wrong hospital).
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
  },
  (table) => [unique().on(table.doctorId, table.hospitalId, table.departmentId)],
);

export const updateDoctorAffiliationSchema = createUpdateSchema(doctorAffiliationsTable).omit({
  id: true,
  doctorId: true,
  hospitalId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDoctorAffiliation = typeof doctorAffiliationsTable.$inferInsert;
export type UpdateDoctorAffiliation = z.infer<typeof updateDoctorAffiliationSchema>;
export type DoctorAffiliation = typeof doctorAffiliationsTable.$inferSelect;

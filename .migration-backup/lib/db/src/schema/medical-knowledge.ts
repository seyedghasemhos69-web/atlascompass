import { boolean, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Medical Knowledge (Capability-006, ATLAS-006).
//
// A canonical, educational knowledge entity explaining medical tests,
// investigations, diagnostic procedures, and measurements (e.g. "Complete
// Blood Count", "MRI Brain", "Colonoscopy", "Blood Pressure Measurement").
//
// Atlas provides EDUCATIONAL INFORMATION ONLY. This entity intentionally
// carries no patient-specific data, no report values, no reference ranges,
// and no diagnosis — those are explicitly out of scope and must never be
// added here. Every public page rendering this entity must show the
// educational disclaimer alongside it.
//
// A knowledgeType enum (not free text) constrains what kind of knowledge
// object this is; future types may be added to the enum as new capability
// phases are scoped, but the set stays controlled rather than open text.
export const knowledgeTypeEnum = pgEnum("knowledge_type", [
  "LABORATORY_TEST",
  "IMAGING",
  "DIAGNOSTIC_PROCEDURE",
  "SCREENING",
  "MEASUREMENT",
]);

export const medicalKnowledgeTable = pgTable("medical_knowledge", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  knowledgeType: knowledgeTypeEnum("knowledge_type").notNull(),
  summary: text("summary").notNull(),
  overview: text("overview").notNull(),
  purpose: text("purpose").notNull(),
  preparation: text("preparation").notNull(),
  howItIsPerformed: text("how_it_is_performed").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  status: text("status").notNull().default("draft"),
  verified: boolean("verified").notNull().default(false),
  lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertMedicalKnowledgeSchema = createInsertSchema(medicalKnowledgeTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});
export const updateMedicalKnowledgeSchema = createUpdateSchema(medicalKnowledgeTable).omit({
  id: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertMedicalKnowledge = z.infer<typeof insertMedicalKnowledgeSchema>;
export type UpdateMedicalKnowledge = z.infer<typeof updateMedicalKnowledgeSchema>;
export type MedicalKnowledge = typeof medicalKnowledgeTable.$inferSelect;

import { integer, pgTable, serial, timestamp, unique } from "drizzle-orm/pg-core";
import { guidesTable } from "./guides";
import { medicalKnowledgeTable } from "./medical-knowledge";

// Many-to-many join between medical knowledge entries and canonical guides
// (Capability-006). A knowledge entry can be linked to many guides and a
// guide can be linked to many knowledge entries; the unique constraint
// prevents duplicate links, not duplicate content.
export const medicalKnowledgeGuidesTable = pgTable(
  "medical_knowledge_guides",
  {
    id: serial("id").primaryKey(),
    medicalKnowledgeId: integer("medical_knowledge_id")
      .notNull()
      .references(() => medicalKnowledgeTable.id, { onDelete: "cascade" }),
    guideId: integer("guide_id")
      .notNull()
      .references(() => guidesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.medicalKnowledgeId, table.guideId)],
);

export type InsertMedicalKnowledgeGuide = typeof medicalKnowledgeGuidesTable.$inferInsert;
export type MedicalKnowledgeGuide = typeof medicalKnowledgeGuidesTable.$inferSelect;

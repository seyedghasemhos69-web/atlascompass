import { integer, pgTable, serial, timestamp, unique } from "drizzle-orm/pg-core";
import { departmentsTable } from "./departments";
import { medicalKnowledgeTable } from "./medical-knowledge";

// Many-to-many join between medical knowledge entries and canonical
// departments (Capability-006). A knowledge entry can be linked to many
// departments and a department can be linked to many knowledge entries;
// the unique constraint prevents duplicate links, not duplicate content.
export const medicalKnowledgeDepartmentsTable = pgTable(
  "medical_knowledge_departments",
  {
    id: serial("id").primaryKey(),
    medicalKnowledgeId: integer("medical_knowledge_id")
      .notNull()
      .references(() => medicalKnowledgeTable.id, { onDelete: "cascade" }),
    departmentId: integer("department_id")
      .notNull()
      .references(() => departmentsTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.medicalKnowledgeId, table.departmentId)],
);

export type InsertMedicalKnowledgeDepartment = typeof medicalKnowledgeDepartmentsTable.$inferInsert;
export type MedicalKnowledgeDepartment = typeof medicalKnowledgeDepartmentsTable.$inferSelect;

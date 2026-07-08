import { integer, pgTable, serial, timestamp, unique } from "drizzle-orm/pg-core";
import { hospitalsTable } from "./hospitals";
import { departmentsTable } from "./departments";

// Many-to-many join between hospitals and canonical departments
// (Capability-004). A department can be linked to many hospitals and a
// hospital can offer many departments; the unique constraint prevents
// duplicate links, not duplicate department content.
export const hospitalDepartmentsTable = pgTable(
  "hospital_departments",
  {
    id: serial("id").primaryKey(),
    hospitalId: integer("hospital_id")
      .notNull()
      .references(() => hospitalsTable.id, { onDelete: "cascade" }),
    departmentId: integer("department_id")
      .notNull()
      .references(() => departmentsTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.hospitalId, table.departmentId)],
);

export type InsertHospitalDepartment = typeof hospitalDepartmentsTable.$inferInsert;
export type HospitalDepartment = typeof hospitalDepartmentsTable.$inferSelect;

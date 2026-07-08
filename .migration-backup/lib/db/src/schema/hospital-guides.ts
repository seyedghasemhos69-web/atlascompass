import { integer, pgTable, serial, timestamp, unique } from "drizzle-orm/pg-core";
import { hospitalsTable } from "./hospitals";
import { guidesTable } from "./guides";

// Guide Management (Capability-003), Phase 2.
//
// Many-to-many join table between Hospitals and Guides: a guide may be
// referenced by many hospitals, and a hospital may reference many guides.
// This keeps Guide content reusable and independent of any single
// hospital — hospital pages only ever reference guides through this join,
// never duplicate guide content.
export const hospitalGuidesTable = pgTable(
  "hospital_guides",
  {
    id: serial("id").primaryKey(),
    hospitalId: integer("hospital_id")
      .notNull()
      .references(() => hospitalsTable.id, { onDelete: "cascade" }),
    guideId: integer("guide_id")
      .notNull()
      .references(() => guidesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.hospitalId, table.guideId)],
);

export type InsertHospitalGuide = typeof hospitalGuidesTable.$inferInsert;
export type HospitalGuide = typeof hospitalGuidesTable.$inferSelect;

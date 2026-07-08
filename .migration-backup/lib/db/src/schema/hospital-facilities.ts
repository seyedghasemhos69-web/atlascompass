import { integer, pgTable, serial, timestamp, unique } from "drizzle-orm/pg-core";
import { hospitalsTable } from "./hospitals";
import { facilitiesTable } from "./facilities";

// Many-to-many join between hospitals and canonical facilities
// (Capability-005). A facility can be linked to many hospitals and a
// hospital can offer many facilities; the unique constraint prevents
// duplicate links, not duplicate facility content.
export const hospitalFacilitiesTable = pgTable(
  "hospital_facilities",
  {
    id: serial("id").primaryKey(),
    hospitalId: integer("hospital_id")
      .notNull()
      .references(() => hospitalsTable.id, { onDelete: "cascade" }),
    facilityId: integer("facility_id")
      .notNull()
      .references(() => facilitiesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.hospitalId, table.facilityId)],
);

export type InsertHospitalFacility = typeof hospitalFacilitiesTable.$inferInsert;
export type HospitalFacility = typeof hospitalFacilitiesTable.$inferSelect;

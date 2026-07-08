import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { opdSchedulesTable } from "./opd-schedules";

// OPD Schedule Slots (Capability-009, ATLAS-009).
//
// A Schedule Slot is one recurring day/time window belonging to an OPD
// Schedule (e.g. "Monday, 09:00-13:00"). Kept as a separate child table
// rather than day/time columns on OPD Schedule itself, so:
//   - shared OPD attributes (title, registration, notes, status,
//     verification) are stored exactly once per schedule, not repeated
//     once per weekday;
//   - multiple shifts per day (e.g. a morning and an evening block) are
//     just additional rows, not a schema change;
//   - a future Appointment capability has a natural, specific thing to
//     book against (see docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md,
//     Section 6) — a slot is a recurring template, an appointment books one
//     concrete occurrence of it.
//
// dayOfWeek uses 0 (Sunday) - 6 (Saturday), matching JavaScript's
// Date.getDay() convention so no separate mapping is needed on the client.
// startTime/endTime are stored as plain "HH:mm" text — this is a simple
// recurring weekly window with no timezone/date component, and no
// recurrence engine is in scope (see the OPD Schedule domain design doc).
export const opdScheduleSlotsTable = pgTable("opd_schedule_slots", {
  id: serial("id").primaryKey(),
  opdScheduleId: integer("opd_schedule_id")
    .notNull()
    .references(() => opdSchedulesTable.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type InsertOpdScheduleSlot = typeof opdScheduleSlotsTable.$inferInsert;
export type OpdScheduleSlot = typeof opdScheduleSlotsTable.$inferSelect;

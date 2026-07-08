// Export your models here. Add one export per file.
//
// Each model/table should ideally be split into different files.
// Each model/table should define a Drizzle table, insert schema, and types:
//
//   import { pgTable, text, serial } from "drizzle-orm/pg-core";
//   import { createInsertSchema } from "drizzle-zod";
//   import { z } from "zod/v4";
//
//   export const postsTable = pgTable("posts", {
//     id: serial("id").primaryKey(),
//     title: text("title").notNull(),
//   });
//
//   export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true });
//   export type InsertPost = z.infer<typeof insertPostSchema>;
//   export type Post = typeof postsTable.$inferSelect;

export * from "./hospitals";
export * from "./hospital-sources";
export * from "./guides";
export * from "./hospital-guides";
export * from "./departments";
export * from "./hospital-departments";
export * from "./facilities";
export * from "./hospital-facilities";
export * from "./medical-knowledge";
export * from "./medical-knowledge-departments";
export * from "./medical-knowledge-guides";
export * from "./doctors";
export * from "./doctor-affiliations";
export * from "./opd-schedules";
export * from "./opd-schedule-slots";
export * from "./registration-guidance";

// TODO(Capability-010+): a future canonical Procedure/Service entity (MRI,
// CT Scan, Dialysis, etc.) should follow the same entity+join-table
// pattern as facilities/departments, not be folded into the Facility
// entity. Medical Knowledge (Capability-006) is intentionally independent
// of Hospital — do not add a hospital relationship to it.

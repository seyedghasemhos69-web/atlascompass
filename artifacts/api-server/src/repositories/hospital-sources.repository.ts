import { asc, desc, eq } from "drizzle-orm";
import {
  db,
  hospitalSourcesTable,
  type HospitalSource,
  type InsertHospitalSource,
  type UpdateHospitalSource,
} from "@workspace/db";

/**
 * Data-access layer for the HospitalSource entity (ATLAS-012).
 * Intentionally thin: no business logic, no caching.
 *
 * Sources are never hard-deleted. Use update() with { active: false }
 * to retire a source. The ON DELETE RESTRICT FK on entity citation
 * columns enforces this at the database level.
 */
export const HospitalSourcesRepository = {
  async listByHospitalId(hospitalId: number): Promise<HospitalSource[]> {
    return db
      .select()
      .from(hospitalSourcesTable)
      .where(eq(hospitalSourcesTable.hospitalId, hospitalId))
      .orderBy(desc(hospitalSourcesTable.active), asc(hospitalSourcesTable.displayName));
  },

  async getById(id: number): Promise<HospitalSource | undefined> {
    const [source] = await db
      .select()
      .from(hospitalSourcesTable)
      .where(eq(hospitalSourcesTable.id, id));
    return source;
  },

  async create(data: InsertHospitalSource): Promise<HospitalSource> {
    const [source] = await db.insert(hospitalSourcesTable).values(data).returning();
    return source;
  },

  async update(id: number, data: UpdateHospitalSource): Promise<HospitalSource | undefined> {
    const [source] = await db
      .update(hospitalSourcesTable)
      .set(data)
      .where(eq(hospitalSourcesTable.id, id))
      .returning();
    return source;
  },
};

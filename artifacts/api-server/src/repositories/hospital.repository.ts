import { eq, getTableColumns } from "drizzle-orm";
import {
  db,
  hospitalsTable,
  hospitalSourcesTable,
  type Hospital,
  type InsertHospital,
  type UpdateHospital,
} from "@workspace/db";

export type HospitalWithSource = Hospital & { sourceName: string | null };

const hospitalColumns = getTableColumns(hospitalsTable);

/**
 * Data-access layer for the Hospital entity. Intentionally thin: no
 * business logic (e.g. slug generation), no search, no caching. Callers
 * (routes/services) are responsible for validation and any orchestration.
 *
 * All read and update methods LEFT JOIN hospital_sources to return
 * sourceName alongside the entity — added in ATLAS-012 Milestone B.
 */
export const HospitalRepository = {
  async create(data: InsertHospital & { slug: string }): Promise<Hospital> {
    const [hospital] = await db.insert(hospitalsTable).values(data).returning();
    return hospital;
  },

  async update(id: number, data: UpdateHospital): Promise<HospitalWithSource | undefined> {
    const [updated] = await db
      .update(hospitalsTable)
      .set(data)
      .where(eq(hospitalsTable.id, id))
      .returning();
    if (!updated) return undefined;
    return this.findById(id);
  },

  async delete(id: number): Promise<Hospital | undefined> {
    const [hospital] = await db.delete(hospitalsTable).where(eq(hospitalsTable.id, id)).returning();
    return hospital;
  },

  async findById(id: number): Promise<HospitalWithSource | undefined> {
    const [hospital] = await db
      .select({ ...hospitalColumns, sourceName: hospitalSourcesTable.displayName })
      .from(hospitalsTable)
      .leftJoin(hospitalSourcesTable, eq(hospitalsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(hospitalsTable.id, id));
    return hospital;
  },

  async findBySlug(slug: string): Promise<HospitalWithSource | undefined> {
    const [hospital] = await db
      .select({ ...hospitalColumns, sourceName: hospitalSourcesTable.displayName })
      .from(hospitalsTable)
      .leftJoin(hospitalSourcesTable, eq(hospitalsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(hospitalsTable.slug, slug));
    return hospital;
  },

  async list(): Promise<HospitalWithSource[]> {
    return db
      .select({ ...hospitalColumns, sourceName: hospitalSourcesTable.displayName })
      .from(hospitalsTable)
      .leftJoin(hospitalSourcesTable, eq(hospitalsTable.sourceId, hospitalSourcesTable.id))
      .orderBy(hospitalsTable.createdAt);
  },
};

// TODO(Capability-002+): once search/filtering requirements exist (e.g. by
// city, hospitalType, verified status), add dedicated repository methods
// rather than growing `list()` with ad hoc query params.

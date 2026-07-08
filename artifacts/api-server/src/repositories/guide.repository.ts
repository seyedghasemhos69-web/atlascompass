import { eq, and, desc, inArray, getTableColumns } from "drizzle-orm";
import {
  db,
  guidesTable,
  hospitalGuidesTable,
  hospitalSourcesTable,
  hospitalsTable,
  type Guide,
  type InsertGuide,
  type UpdateGuide,
  type Hospital,
} from "@workspace/db";

export type GuideWithSource = Guide & { sourceName: string | null };

const guideColumns = getTableColumns(guidesTable);

/**
 * Data-access layer for the Guide entity and its many-to-many relationship
 * to hospitals. Intentionally thin: no business logic, no search ranking,
 * no caching. Callers (routes) are responsible for validation and any
 * orchestration.
 *
 * All read and update methods LEFT JOIN hospital_sources to return
 * sourceName alongside the entity — added in ATLAS-012 Milestone B.
 */
export const GuideRepository = {
  async create(data: InsertGuide & { slug: string }): Promise<Guide> {
    const [guide] = await db.insert(guidesTable).values(data).returning();
    return guide;
  },

  async update(id: number, data: UpdateGuide): Promise<GuideWithSource | undefined> {
    const [updated] = await db
      .update(guidesTable)
      .set(data)
      .where(eq(guidesTable.id, id))
      .returning();
    if (!updated) return undefined;
    return this.findById(id);
  },

  async delete(id: number): Promise<Guide | undefined> {
    const [guide] = await db.delete(guidesTable).where(eq(guidesTable.id, id)).returning();
    return guide;
  },

  async findById(id: number): Promise<GuideWithSource | undefined> {
    const [guide] = await db
      .select({ ...guideColumns, sourceName: hospitalSourcesTable.displayName })
      .from(guidesTable)
      .leftJoin(hospitalSourcesTable, eq(guidesTable.sourceId, hospitalSourcesTable.id))
      .where(eq(guidesTable.id, id));
    return guide;
  },

  async findBySlug(slug: string): Promise<GuideWithSource | undefined> {
    const [guide] = await db
      .select({ ...guideColumns, sourceName: hospitalSourcesTable.displayName })
      .from(guidesTable)
      .leftJoin(hospitalSourcesTable, eq(guidesTable.sourceId, hospitalSourcesTable.id))
      .where(eq(guidesTable.slug, slug));
    return guide;
  },

  async list(): Promise<GuideWithSource[]> {
    return db
      .select({ ...guideColumns, sourceName: hospitalSourcesTable.displayName })
      .from(guidesTable)
      .leftJoin(hospitalSourcesTable, eq(guidesTable.sourceId, hospitalSourcesTable.id))
      .orderBy(desc(guidesTable.createdAt));
  },

  async listPublished(): Promise<GuideWithSource[]> {
    return db
      .select({ ...guideColumns, sourceName: hospitalSourcesTable.displayName })
      .from(guidesTable)
      .leftJoin(hospitalSourcesTable, eq(guidesTable.sourceId, hospitalSourcesTable.id))
      .where(eq(guidesTable.status, "published"))
      .orderBy(desc(guidesTable.createdAt));
  },

  async listByHospital(
    hospitalId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<GuideWithSource[]> {
    const conditions = [eq(hospitalGuidesTable.hospitalId, hospitalId)];
    if (options.publishedOnly) {
      conditions.push(eq(guidesTable.status, "published"));
    }

    const rows = await db
      .select({ guide: guidesTable, sourceName: hospitalSourcesTable.displayName })
      .from(hospitalGuidesTable)
      .innerJoin(guidesTable, eq(hospitalGuidesTable.guideId, guidesTable.id))
      .leftJoin(hospitalSourcesTable, eq(guidesTable.sourceId, hospitalSourcesTable.id))
      .where(and(...conditions))
      .orderBy(desc(guidesTable.createdAt));

    return rows.map((row) => ({ ...row.guide, sourceName: row.sourceName ?? null }));
  },

  async listHospitalsForGuide(guideId: number): Promise<Hospital[]> {
    const rows = await db
      .select({ hospital: hospitalsTable })
      .from(hospitalGuidesTable)
      .innerJoin(hospitalsTable, eq(hospitalGuidesTable.hospitalId, hospitalsTable.id))
      .where(eq(hospitalGuidesTable.guideId, guideId))
      .orderBy(hospitalsTable.name);

    return rows.map((row) => row.hospital);
  },

  /** Replaces the full set of hospitals a guide is associated with. */
  async setHospitalsForGuide(guideId: number, hospitalIds: number[]): Promise<Hospital[]> {
    await db.transaction(async (tx) => {
      await tx.delete(hospitalGuidesTable).where(eq(hospitalGuidesTable.guideId, guideId));

      if (hospitalIds.length > 0) {
        await tx
          .insert(hospitalGuidesTable)
          .values(hospitalIds.map((hospitalId) => ({ guideId, hospitalId })))
          .onConflictDoNothing();
      }
    });

    return this.listHospitalsForGuide(guideId);
  },

  async findHospitalsByIds(hospitalIds: number[]): Promise<Hospital[]> {
    if (hospitalIds.length === 0) return [];
    return db.select().from(hospitalsTable).where(inArray(hospitalsTable.id, hospitalIds));
  },
};

// TODO(Capability-004+): once search/filtering requirements exist (e.g. by
// category), add dedicated repository methods rather than growing `list()`
// with ad hoc query params.

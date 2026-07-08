import { eq } from "drizzle-orm";
import { db, hospitalsTable, type Hospital, type InsertHospital, type UpdateHospital } from "@workspace/db";

/**
 * Data-access layer for the Hospital entity. Intentionally thin: no
 * business logic (e.g. slug generation), no search, no caching. Callers
 * (routes/services) are responsible for validation and any orchestration.
 */
export const HospitalRepository = {
  async create(data: InsertHospital & { slug: string }): Promise<Hospital> {
    const [hospital] = await db.insert(hospitalsTable).values(data).returning();
    return hospital;
  },

  async update(id: number, data: UpdateHospital): Promise<Hospital | undefined> {
    const [hospital] = await db
      .update(hospitalsTable)
      .set(data)
      .where(eq(hospitalsTable.id, id))
      .returning();
    return hospital;
  },

  async delete(id: number): Promise<Hospital | undefined> {
    const [hospital] = await db.delete(hospitalsTable).where(eq(hospitalsTable.id, id)).returning();
    return hospital;
  },

  async findById(id: number): Promise<Hospital | undefined> {
    const [hospital] = await db.select().from(hospitalsTable).where(eq(hospitalsTable.id, id));
    return hospital;
  },

  async findBySlug(slug: string): Promise<Hospital | undefined> {
    const [hospital] = await db.select().from(hospitalsTable).where(eq(hospitalsTable.slug, slug));
    return hospital;
  },

  async list(): Promise<Hospital[]> {
    return db.select().from(hospitalsTable).orderBy(hospitalsTable.createdAt);
  },
};

// TODO(Capability-002+): once search/filtering requirements exist (e.g. by
// city, hospitalType, verified status), add dedicated repository methods
// rather than growing `list()` with ad hoc query params.

import { eq, and, desc, inArray } from "drizzle-orm";
import {
  db,
  medicalKnowledgeTable,
  medicalKnowledgeDepartmentsTable,
  medicalKnowledgeGuidesTable,
  departmentsTable,
  guidesTable,
  type MedicalKnowledge,
  type InsertMedicalKnowledge,
  type UpdateMedicalKnowledge,
  type Department,
  type Guide,
} from "@workspace/db";

/**
 * Data-access layer for the Medical Knowledge entity (Capability-006) and
 * its two many-to-many relationships: to Departments and to Guides.
 * Intentionally thin: no business logic, no search ranking, no caching.
 * Callers (routes) are responsible for validation and any orchestration.
 *
 * This entity has no relationship to Hospital by design — see the
 * schema-level comment in lib/db/src/schema/medical-knowledge.ts.
 */
export const MedicalKnowledgeRepository = {
  async create(data: InsertMedicalKnowledge & { slug: string }): Promise<MedicalKnowledge> {
    const [entry] = await db.insert(medicalKnowledgeTable).values(data).returning();
    return entry;
  },

  async update(id: number, data: UpdateMedicalKnowledge): Promise<MedicalKnowledge | undefined> {
    const [entry] = await db
      .update(medicalKnowledgeTable)
      .set(data)
      .where(eq(medicalKnowledgeTable.id, id))
      .returning();
    return entry;
  },

  async delete(id: number): Promise<MedicalKnowledge | undefined> {
    const [entry] = await db
      .delete(medicalKnowledgeTable)
      .where(eq(medicalKnowledgeTable.id, id))
      .returning();
    return entry;
  },

  async findById(id: number): Promise<MedicalKnowledge | undefined> {
    const [entry] = await db
      .select()
      .from(medicalKnowledgeTable)
      .where(eq(medicalKnowledgeTable.id, id));
    return entry;
  },

  async findBySlug(slug: string): Promise<MedicalKnowledge | undefined> {
    const [entry] = await db
      .select()
      .from(medicalKnowledgeTable)
      .where(eq(medicalKnowledgeTable.slug, slug));
    return entry;
  },

  async list(): Promise<MedicalKnowledge[]> {
    return db.select().from(medicalKnowledgeTable).orderBy(desc(medicalKnowledgeTable.createdAt));
  },

  async listPublished(): Promise<MedicalKnowledge[]> {
    return db
      .select()
      .from(medicalKnowledgeTable)
      .where(eq(medicalKnowledgeTable.status, "published"))
      .orderBy(desc(medicalKnowledgeTable.createdAt));
  },

  async listByDepartment(
    departmentId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<MedicalKnowledge[]> {
    const conditions = [eq(medicalKnowledgeDepartmentsTable.departmentId, departmentId)];
    if (options.publishedOnly) {
      conditions.push(eq(medicalKnowledgeTable.status, "published"));
    }

    const rows = await db
      .select({ entry: medicalKnowledgeTable })
      .from(medicalKnowledgeDepartmentsTable)
      .innerJoin(
        medicalKnowledgeTable,
        eq(medicalKnowledgeDepartmentsTable.medicalKnowledgeId, medicalKnowledgeTable.id),
      )
      .where(and(...conditions))
      .orderBy(desc(medicalKnowledgeTable.createdAt));

    return rows.map((row) => row.entry);
  },

  async listByGuide(
    guideId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<MedicalKnowledge[]> {
    const conditions = [eq(medicalKnowledgeGuidesTable.guideId, guideId)];
    if (options.publishedOnly) {
      conditions.push(eq(medicalKnowledgeTable.status, "published"));
    }

    const rows = await db
      .select({ entry: medicalKnowledgeTable })
      .from(medicalKnowledgeGuidesTable)
      .innerJoin(
        medicalKnowledgeTable,
        eq(medicalKnowledgeGuidesTable.medicalKnowledgeId, medicalKnowledgeTable.id),
      )
      .where(and(...conditions))
      .orderBy(desc(medicalKnowledgeTable.createdAt));

    return rows.map((row) => row.entry);
  },

  async listDepartmentsForKnowledge(medicalKnowledgeId: number): Promise<Department[]> {
    const rows = await db
      .select({ department: departmentsTable })
      .from(medicalKnowledgeDepartmentsTable)
      .innerJoin(
        departmentsTable,
        eq(medicalKnowledgeDepartmentsTable.departmentId, departmentsTable.id),
      )
      .where(eq(medicalKnowledgeDepartmentsTable.medicalKnowledgeId, medicalKnowledgeId))
      .orderBy(departmentsTable.name);

    return rows.map((row) => row.department);
  },

  /** Replaces the full set of departments a medical knowledge entry is associated with. */
  async setDepartmentsForKnowledge(
    medicalKnowledgeId: number,
    departmentIds: number[],
  ): Promise<Department[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(medicalKnowledgeDepartmentsTable)
        .where(eq(medicalKnowledgeDepartmentsTable.medicalKnowledgeId, medicalKnowledgeId));

      if (departmentIds.length > 0) {
        await tx
          .insert(medicalKnowledgeDepartmentsTable)
          .values(departmentIds.map((departmentId) => ({ medicalKnowledgeId, departmentId })))
          .onConflictDoNothing();
      }
    });

    return this.listDepartmentsForKnowledge(medicalKnowledgeId);
  },

  async listGuidesForKnowledge(medicalKnowledgeId: number): Promise<Guide[]> {
    const rows = await db
      .select({ guide: guidesTable })
      .from(medicalKnowledgeGuidesTable)
      .innerJoin(guidesTable, eq(medicalKnowledgeGuidesTable.guideId, guidesTable.id))
      .where(eq(medicalKnowledgeGuidesTable.medicalKnowledgeId, medicalKnowledgeId))
      .orderBy(guidesTable.title);

    return rows.map((row) => row.guide);
  },

  /** Replaces the full set of guides a medical knowledge entry is associated with. */
  async setGuidesForKnowledge(medicalKnowledgeId: number, guideIds: number[]): Promise<Guide[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(medicalKnowledgeGuidesTable)
        .where(eq(medicalKnowledgeGuidesTable.medicalKnowledgeId, medicalKnowledgeId));

      if (guideIds.length > 0) {
        await tx
          .insert(medicalKnowledgeGuidesTable)
          .values(guideIds.map((guideId) => ({ medicalKnowledgeId, guideId })))
          .onConflictDoNothing();
      }
    });

    return this.listGuidesForKnowledge(medicalKnowledgeId);
  },

  async findDepartmentsByIds(departmentIds: number[]): Promise<Department[]> {
    if (departmentIds.length === 0) return [];
    return db.select().from(departmentsTable).where(inArray(departmentsTable.id, departmentIds));
  },

  async findGuidesByIds(guideIds: number[]): Promise<Guide[]> {
    if (guideIds.length === 0) return [];
    return db.select().from(guidesTable).where(inArray(guidesTable.id, guideIds));
  },
};

import { eq, and, desc, inArray, getTableColumns } from "drizzle-orm";
import {
  db,
  departmentsTable,
  hospitalDepartmentsTable,
  hospitalSourcesTable,
  hospitalsTable,
  type Department,
  type InsertDepartment,
  type UpdateDepartment,
  type Hospital,
} from "@workspace/db";

export type DepartmentWithSource = Department & { sourceName: string | null };

const departmentColumns = getTableColumns(departmentsTable);

/**
 * Data-access layer for the Department entity and its many-to-many
 * relationship to hospitals. Intentionally thin: no business logic, no
 * search ranking, no caching. Callers (routes) are responsible for
 * validation and any orchestration.
 *
 * All read and update methods LEFT JOIN hospital_sources to return
 * sourceName alongside the entity — added in ATLAS-012 Milestone B.
 */
export const DepartmentRepository = {
  async create(data: InsertDepartment & { slug: string }): Promise<Department> {
    const [department] = await db.insert(departmentsTable).values(data).returning();
    return department;
  },

  async update(id: number, data: UpdateDepartment): Promise<DepartmentWithSource | undefined> {
    const [updated] = await db
      .update(departmentsTable)
      .set(data)
      .where(eq(departmentsTable.id, id))
      .returning();
    if (!updated) return undefined;
    return this.findById(id);
  },

  async delete(id: number): Promise<Department | undefined> {
    const [department] = await db
      .delete(departmentsTable)
      .where(eq(departmentsTable.id, id))
      .returning();
    return department;
  },

  async findById(id: number): Promise<DepartmentWithSource | undefined> {
    const [department] = await db
      .select({ ...departmentColumns, sourceName: hospitalSourcesTable.displayName })
      .from(departmentsTable)
      .leftJoin(hospitalSourcesTable, eq(departmentsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(departmentsTable.id, id));
    return department;
  },

  async findBySlug(slug: string): Promise<DepartmentWithSource | undefined> {
    const [department] = await db
      .select({ ...departmentColumns, sourceName: hospitalSourcesTable.displayName })
      .from(departmentsTable)
      .leftJoin(hospitalSourcesTable, eq(departmentsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(departmentsTable.slug, slug));
    return department;
  },

  async list(): Promise<DepartmentWithSource[]> {
    return db
      .select({ ...departmentColumns, sourceName: hospitalSourcesTable.displayName })
      .from(departmentsTable)
      .leftJoin(hospitalSourcesTable, eq(departmentsTable.sourceId, hospitalSourcesTable.id))
      .orderBy(desc(departmentsTable.createdAt));
  },

  async listPublished(): Promise<DepartmentWithSource[]> {
    return db
      .select({ ...departmentColumns, sourceName: hospitalSourcesTable.displayName })
      .from(departmentsTable)
      .leftJoin(hospitalSourcesTable, eq(departmentsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(departmentsTable.status, "published"))
      .orderBy(desc(departmentsTable.createdAt));
  },

  async listByHospital(
    hospitalId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<DepartmentWithSource[]> {
    const conditions = [eq(hospitalDepartmentsTable.hospitalId, hospitalId)];
    if (options.publishedOnly) {
      conditions.push(eq(departmentsTable.status, "published"));
    }

    const rows = await db
      .select({ department: departmentsTable, sourceName: hospitalSourcesTable.displayName })
      .from(hospitalDepartmentsTable)
      .innerJoin(departmentsTable, eq(hospitalDepartmentsTable.departmentId, departmentsTable.id))
      .leftJoin(hospitalSourcesTable, eq(departmentsTable.sourceId, hospitalSourcesTable.id))
      .where(and(...conditions))
      .orderBy(desc(departmentsTable.createdAt));

    return rows.map((row) => ({ ...row.department, sourceName: row.sourceName ?? null }));
  },

  async listHospitalsForDepartment(departmentId: number): Promise<Hospital[]> {
    const rows = await db
      .select({ hospital: hospitalsTable })
      .from(hospitalDepartmentsTable)
      .innerJoin(hospitalsTable, eq(hospitalDepartmentsTable.hospitalId, hospitalsTable.id))
      .where(eq(hospitalDepartmentsTable.departmentId, departmentId))
      .orderBy(hospitalsTable.name);

    return rows.map((row) => row.hospital);
  },

  /** Replaces the full set of hospitals a department is associated with. */
  async setHospitalsForDepartment(
    departmentId: number,
    hospitalIds: number[],
  ): Promise<Hospital[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(hospitalDepartmentsTable)
        .where(eq(hospitalDepartmentsTable.departmentId, departmentId));

      if (hospitalIds.length > 0) {
        await tx
          .insert(hospitalDepartmentsTable)
          .values(hospitalIds.map((hospitalId) => ({ departmentId, hospitalId })))
          .onConflictDoNothing();
      }
    });

    return this.listHospitalsForDepartment(departmentId);
  },

  async findHospitalsByIds(hospitalIds: number[]): Promise<Hospital[]> {
    if (hospitalIds.length === 0) return [];
    return db.select().from(hospitalsTable).where(inArray(hospitalsTable.id, hospitalIds));
  },
};

// TODO(Capability-005+): once doctors exist, they will likely reference
// departmentId directly (a doctor belongs to one department at one
// hospital) — do not model that relationship here ahead of that design.

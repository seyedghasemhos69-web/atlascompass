import { eq, and, desc } from "drizzle-orm";
import {
  db,
  doctorsTable,
  doctorAffiliationsTable,
  hospitalsTable,
  departmentsTable,
  type Doctor,
  type InsertDoctor,
  type UpdateDoctor,
} from "@workspace/db";

export type DoctorAffiliationWithDoctor = {
  id: number;
  doctorId: number;
  doctorName: string;
  doctorSlug: string;
  hospitalId: number;
  hospitalName: string;
  hospitalSlug: string;
  departmentId: number | null;
  departmentName: string | null;
  designation: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type DoctorAffiliationDetail = {
  id: number;
  doctorId: number;
  hospitalId: number;
  hospitalName: string;
  hospitalSlug: string;
  departmentId: number | null;
  departmentName: string | null;
  designation: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AffiliatedDoctor = {
  id: number;
  slug: string;
  name: string;
  qualification: string;
  shortBio: string;
  languages: string;
  experienceYears: number;
  verified: boolean;
  affiliationDesignation: string;
  isPrimary: boolean;
  hospitalId: number;
  hospitalName: string;
  hospitalSlug: string;
  departmentId: number | null;
  departmentName: string | null;
  departmentSlug: string | null;
};

export type SetDoctorAffiliationInput = {
  hospitalId: number;
  departmentId?: number | null;
  designation: string;
  isPrimary: boolean;
};

/**
 * Data-access layer for the Doctor entity and its ternary affiliation join
 * to hospitals/departments (doctorAffiliationsTable). Intentionally thin:
 * no business logic, no search ranking, no caching. Callers (routes) are
 * responsible for validation and any orchestration.
 */
export const DoctorRepository = {
  async create(data: InsertDoctor & { slug: string }): Promise<Doctor> {
    const [doctor] = await db.insert(doctorsTable).values(data).returning();
    return doctor;
  },

  async update(id: number, data: UpdateDoctor): Promise<Doctor | undefined> {
    const [doctor] = await db
      .update(doctorsTable)
      .set(data)
      .where(eq(doctorsTable.id, id))
      .returning();
    return doctor;
  },

  async delete(id: number): Promise<Doctor | undefined> {
    const [doctor] = await db.delete(doctorsTable).where(eq(doctorsTable.id, id)).returning();
    return doctor;
  },

  async findById(id: number): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
    return doctor;
  },

  async findBySlug(slug: string): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.slug, slug));
    return doctor;
  },

  async list(): Promise<Doctor[]> {
    return db.select().from(doctorsTable).orderBy(desc(doctorsTable.createdAt));
  },

  async listPublished(): Promise<Doctor[]> {
    return db
      .select()
      .from(doctorsTable)
      .where(eq(doctorsTable.status, "published"))
      .orderBy(desc(doctorsTable.createdAt));
  },

  /**
   * Lists every doctor affiliation across the whole system, enriched with
   * the doctor's own name/slug. Used by the OPD Schedule admin form to
   * pick a doctorAffiliationId without a per-doctor round trip.
   */
  async listAllAffiliations(): Promise<DoctorAffiliationWithDoctor[]> {
    const rows = await db
      .select({
        id: doctorAffiliationsTable.id,
        doctorId: doctorAffiliationsTable.doctorId,
        doctorName: doctorsTable.name,
        doctorSlug: doctorsTable.slug,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        designation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        createdAt: doctorAffiliationsTable.createdAt,
        updatedAt: doctorAffiliationsTable.updatedAt,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .orderBy(doctorsTable.name, hospitalsTable.name);

    return rows.map((row) => ({
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
    }));
  },

  async listAffiliationsForDoctor(doctorId: number): Promise<DoctorAffiliationDetail[]> {
    const rows = await db
      .select({
        id: doctorAffiliationsTable.id,
        doctorId: doctorAffiliationsTable.doctorId,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        designation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        createdAt: doctorAffiliationsTable.createdAt,
        updatedAt: doctorAffiliationsTable.updatedAt,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .where(eq(doctorAffiliationsTable.doctorId, doctorId))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), hospitalsTable.name);

    return rows.map((row) => ({
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
    }));
  },

  /** Replaces the full set of affiliations a doctor has. */
  async setAffiliationsForDoctor(
    doctorId: number,
    affiliations: SetDoctorAffiliationInput[],
  ): Promise<DoctorAffiliationDetail[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(doctorAffiliationsTable)
        .where(eq(doctorAffiliationsTable.doctorId, doctorId));

      if (affiliations.length > 0) {
        await tx.insert(doctorAffiliationsTable).values(
          affiliations.map((affiliation) => ({
            doctorId,
            hospitalId: affiliation.hospitalId,
            departmentId: affiliation.departmentId ?? null,
            designation: affiliation.designation,
            isPrimary: affiliation.isPrimary,
          })),
        );
      }
    });

    return this.listAffiliationsForDoctor(doctorId);
  },

  async listByHospital(
    hospitalId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<AffiliatedDoctor[]> {
    const conditions = [eq(doctorAffiliationsTable.hospitalId, hospitalId)];
    if (options.publishedOnly) {
      conditions.push(eq(doctorsTable.status, "published"));
    }

    const rows = await db
      .select({
        id: doctorsTable.id,
        slug: doctorsTable.slug,
        name: doctorsTable.name,
        qualification: doctorsTable.qualification,
        shortBio: doctorsTable.shortBio,
        languages: doctorsTable.languages,
        experienceYears: doctorsTable.experienceYears,
        verified: doctorsTable.verified,
        affiliationDesignation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        departmentSlug: departmentsTable.slug,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .where(and(...conditions))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), doctorsTable.name);

    return rows.map((row) => ({
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      departmentSlug: row.departmentSlug ?? null,
    }));
  },

  async listByDepartment(
    departmentId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<AffiliatedDoctor[]> {
    const conditions = [eq(doctorAffiliationsTable.departmentId, departmentId)];
    if (options.publishedOnly) {
      conditions.push(eq(doctorsTable.status, "published"));
    }

    const rows = await db
      .select({
        id: doctorsTable.id,
        slug: doctorsTable.slug,
        name: doctorsTable.name,
        qualification: doctorsTable.qualification,
        shortBio: doctorsTable.shortBio,
        languages: doctorsTable.languages,
        experienceYears: doctorsTable.experienceYears,
        verified: doctorsTable.verified,
        affiliationDesignation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        departmentSlug: departmentsTable.slug,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .where(and(...conditions))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), doctorsTable.name);

    return rows.map((row) => ({
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      departmentSlug: row.departmentSlug ?? null,
    }));
  },
};

// TODO(Capability-009+): OPD schedules will reference
// doctorAffiliationsTable.id directly (a schedule belongs to one specific
// doctor+hospital+department combination). Do not attach schedule data to
// Doctor or query around it here ahead of that design.

import { eq, and, desc, getTableColumns } from "drizzle-orm";
import {
  db,
  doctorsTable,
  doctorAffiliationsTable,
  hospitalSourcesTable,
  hospitalsTable,
  departmentsTable,
  type Doctor,
  type InsertDoctor,
  type UpdateDoctor,
  type DoctorAffiliation,
  type UpdateDoctorAffiliation,
} from "@workspace/db";

export type DoctorWithSource = Doctor & { sourceName: string | null };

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
  // Evidence tracking — ATLAS-012 Milestone B.
  sourceId: number | null;
  evidenceNote: string | null;
  sourceName: string | null;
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
  lastVerifiedAt: Date | null;
  affiliationId: number;
  affiliationVerified: boolean;
  affiliationLastVerifiedAt: Date | null;
  affiliationDesignation: string;
  isPrimary: boolean;
  hospitalId: number;
  hospitalName: string;
  hospitalSlug: string;
  departmentId: number | null;
  departmentName: string | null;
  departmentSlug: string | null;
  sourceName: string | null;
  evidenceNote: string | null;
};

export type SetDoctorAffiliationInput = {
  hospitalId: number;
  departmentId?: number | null;
  designation: string;
  isPrimary: boolean;
};

const doctorColumns = getTableColumns(doctorsTable);

/**
 * Data-access layer for the Doctor entity and its ternary affiliation join
 * to hospitals/departments (doctorAffiliationsTable). Intentionally thin:
 * no business logic, no search ranking, no caching. Callers (routes) are
 * responsible for validation and any orchestration.
 *
 * Doctor read/update methods LEFT JOIN hospital_sources to return
 * sourceName. updateAffiliation also includes affiliation source fields —
 * both added in ATLAS-012 Milestone B.
 */
export const DoctorRepository = {
  async create(data: InsertDoctor & { slug: string }): Promise<Doctor> {
    const [doctor] = await db.insert(doctorsTable).values(data).returning();
    return doctor;
  },

  async update(id: number, data: UpdateDoctor): Promise<DoctorWithSource | undefined> {
    const [updated] = await db
      .update(doctorsTable)
      .set(data)
      .where(eq(doctorsTable.id, id))
      .returning();
    if (!updated) return undefined;
    return this.findById(id);
  },

  async delete(id: number): Promise<Doctor | undefined> {
    const [doctor] = await db.delete(doctorsTable).where(eq(doctorsTable.id, id)).returning();
    return doctor;
  },

  async findById(id: number): Promise<DoctorWithSource | undefined> {
    const [doctor] = await db
      .select({ ...doctorColumns, sourceName: hospitalSourcesTable.displayName })
      .from(doctorsTable)
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(doctorsTable.id, id));
    return doctor;
  },

  async findBySlug(slug: string): Promise<DoctorWithSource | undefined> {
    const [doctor] = await db
      .select({ ...doctorColumns, sourceName: hospitalSourcesTable.displayName })
      .from(doctorsTable)
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(doctorsTable.slug, slug));
    return doctor;
  },

  async list(): Promise<DoctorWithSource[]> {
    return db
      .select({ ...doctorColumns, sourceName: hospitalSourcesTable.displayName })
      .from(doctorsTable)
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
      .orderBy(desc(doctorsTable.createdAt));
  },

  async listPublished(): Promise<DoctorWithSource[]> {
    return db
      .select({ ...doctorColumns, sourceName: hospitalSourcesTable.displayName })
      .from(doctorsTable)
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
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
        sourceId: doctorAffiliationsTable.sourceId,
        evidenceNote: doctorAffiliationsTable.evidenceNote,
        sourceName: hospitalSourcesTable.displayName,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .leftJoin(hospitalSourcesTable, eq(doctorAffiliationsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(doctorAffiliationsTable.doctorId, doctorId))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), hospitalsTable.name);

    return rows.map((row) => ({
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      sourceId: row.sourceId ?? null,
      evidenceNote: row.evidenceNote ?? null,
      sourceName: row.sourceName ?? null,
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
        lastVerifiedAt: doctorsTable.lastVerifiedAt,
        affiliationId: doctorAffiliationsTable.id,
        affiliationVerified: doctorAffiliationsTable.verified,
        affiliationLastVerifiedAt: doctorAffiliationsTable.lastVerifiedAt,
        affiliationDesignation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        departmentSlug: departmentsTable.slug,
        sourceName: hospitalSourcesTable.displayName,
        evidenceNote: doctorsTable.evidenceNote,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
      .where(and(...conditions))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), doctorsTable.name);

    return rows.map((row) => ({
      ...row,
      lastVerifiedAt: row.lastVerifiedAt ?? null,
      affiliationLastVerifiedAt: row.affiliationLastVerifiedAt ?? null,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      departmentSlug: row.departmentSlug ?? null,
      sourceName: row.sourceName ?? null,
      evidenceNote: row.evidenceNote ?? null,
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
        lastVerifiedAt: doctorsTable.lastVerifiedAt,
        affiliationId: doctorAffiliationsTable.id,
        affiliationVerified: doctorAffiliationsTable.verified,
        affiliationLastVerifiedAt: doctorAffiliationsTable.lastVerifiedAt,
        affiliationDesignation: doctorAffiliationsTable.designation,
        isPrimary: doctorAffiliationsTable.isPrimary,
        hospitalId: doctorAffiliationsTable.hospitalId,
        hospitalName: hospitalsTable.name,
        hospitalSlug: hospitalsTable.slug,
        departmentId: doctorAffiliationsTable.departmentId,
        departmentName: departmentsTable.name,
        departmentSlug: departmentsTable.slug,
        sourceName: hospitalSourcesTable.displayName,
        evidenceNote: doctorsTable.evidenceNote,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .leftJoin(hospitalSourcesTable, eq(doctorsTable.sourceId, hospitalSourcesTable.id))
      .where(and(...conditions))
      .orderBy(desc(doctorAffiliationsTable.isPrimary), doctorsTable.name);

    return rows.map((row) => ({
      ...row,
      lastVerifiedAt: row.lastVerifiedAt ?? null,
      affiliationLastVerifiedAt: row.affiliationLastVerifiedAt ?? null,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      departmentSlug: row.departmentSlug ?? null,
      sourceName: row.sourceName ?? null,
      evidenceNote: row.evidenceNote ?? null,
    }));
  },

  async updateAffiliation(
    id: number,
    data: UpdateDoctorAffiliation,
  ): Promise<
    | (DoctorAffiliationDetail & { verified: boolean | null; lastVerifiedAt: Date | null })
    | undefined
  > {
    const [updated] = await db
      .update(doctorAffiliationsTable)
      .set(data)
      .where(eq(doctorAffiliationsTable.id, id))
      .returning();
    if (!updated) return undefined;

    const [row] = await db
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
        verified: doctorAffiliationsTable.verified,
        lastVerifiedAt: doctorAffiliationsTable.lastVerifiedAt,
        sourceId: doctorAffiliationsTable.sourceId,
        evidenceNote: doctorAffiliationsTable.evidenceNote,
        sourceName: hospitalSourcesTable.displayName,
      })
      .from(doctorAffiliationsTable)
      .innerJoin(hospitalsTable, eq(doctorAffiliationsTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(doctorAffiliationsTable.departmentId, departmentsTable.id))
      .leftJoin(hospitalSourcesTable, eq(doctorAffiliationsTable.sourceId, hospitalSourcesTable.id))
      .where(eq(doctorAffiliationsTable.id, id));

    if (!row) return undefined;
    return {
      ...row,
      departmentId: row.departmentId ?? null,
      departmentName: row.departmentName ?? null,
      verified: row.verified ?? null,
      lastVerifiedAt: row.lastVerifiedAt ?? null,
      sourceId: row.sourceId ?? null,
      evidenceNote: row.evidenceNote ?? null,
      sourceName: row.sourceName ?? null,
    };
  },
};

// TODO(Capability-009+): OPD schedules will reference
// doctorAffiliationsTable.id directly (a schedule belongs to one specific
// doctor+hospital+department combination). Do not attach schedule data to
// Doctor or query around it here ahead of that design.

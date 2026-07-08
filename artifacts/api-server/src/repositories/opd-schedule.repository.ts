import { eq, and, desc } from "drizzle-orm";
import {
  db,
  opdSchedulesTable,
  opdScheduleSlotsTable,
  hospitalSourcesTable,
  hospitalsTable,
  departmentsTable,
  doctorAffiliationsTable,
  doctorsTable,
  type InsertOpdSchedule,
  type UpdateOpdSchedule,
  type OpdScheduleSlot,
} from "@workspace/db";

export type OpdScheduleDetail = {
  id: number;
  slug: string;
  hospitalId: number;
  hospitalName: string;
  hospitalSlug: string;
  departmentId: number | null;
  departmentName: string | null;
  departmentSlug: string | null;
  doctorAffiliationId: number | null;
  doctorName: string | null;
  doctorSlug: string | null;
  title: string;
  registrationRequired: boolean;
  onlineRegistrationAvailable: boolean;
  notes: string | null;
  status: string;
  verified: boolean;
  lastVerifiedAt: Date | null;
  // Evidence tracking — ATLAS-012 Milestone B.
  sourceId: number | null;
  evidenceNote: string | null;
  sourceName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
  slots: OpdScheduleSlot[];
};

export type SetOpdScheduleSlotInput = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const detailColumns = {
  id: opdSchedulesTable.id,
  slug: opdSchedulesTable.slug,
  hospitalId: opdSchedulesTable.hospitalId,
  hospitalName: hospitalsTable.name,
  hospitalSlug: hospitalsTable.slug,
  departmentId: opdSchedulesTable.departmentId,
  departmentName: departmentsTable.name,
  departmentSlug: departmentsTable.slug,
  doctorAffiliationId: opdSchedulesTable.doctorAffiliationId,
  doctorName: doctorsTable.name,
  doctorSlug: doctorsTable.slug,
  title: opdSchedulesTable.title,
  registrationRequired: opdSchedulesTable.registrationRequired,
  onlineRegistrationAvailable: opdSchedulesTable.onlineRegistrationAvailable,
  notes: opdSchedulesTable.notes,
  status: opdSchedulesTable.status,
  verified: opdSchedulesTable.verified,
  lastVerifiedAt: opdSchedulesTable.lastVerifiedAt,
  sourceId: opdSchedulesTable.sourceId,
  evidenceNote: opdSchedulesTable.evidenceNote,
  sourceName: hospitalSourcesTable.displayName,
  seoTitle: opdSchedulesTable.seoTitle,
  seoDescription: opdSchedulesTable.seoDescription,
  createdAt: opdSchedulesTable.createdAt,
  updatedAt: opdSchedulesTable.updatedAt,
};

/**
 * Data-access layer for the OPD Schedule entity and its child Slots.
 * Intentionally thin: no business logic (e.g. the "at least one of
 * department/doctorAffiliation" rule lives in validators/routes, not
 * here), no search ranking, no caching.
 */
export const OpdScheduleRepository = {
  async create(data: InsertOpdSchedule & { slug: string }) {
    const [schedule] = await db.insert(opdSchedulesTable).values(data).returning();
    return schedule;
  },

  async update(id: number, data: UpdateOpdSchedule) {
    const [schedule] = await db
      .update(opdSchedulesTable)
      .set(data)
      .where(eq(opdSchedulesTable.id, id))
      .returning();
    return schedule;
  },

  async delete(id: number) {
    const [schedule] = await db
      .delete(opdSchedulesTable)
      .where(eq(opdSchedulesTable.id, id))
      .returning();
    return schedule;
  },

  async findRawById(id: number) {
    const [schedule] = await db
      .select()
      .from(opdSchedulesTable)
      .where(eq(opdSchedulesTable.id, id));
    return schedule;
  },

  async findBySlug(slug: string) {
    const [schedule] = await db
      .select()
      .from(opdSchedulesTable)
      .where(eq(opdSchedulesTable.slug, slug));
    return schedule;
  },

  async findDetailById(id: number): Promise<OpdScheduleDetail | undefined> {
    const [row] = await this.baseDetailQuery().where(eq(opdSchedulesTable.id, id));
    if (!row) return undefined;
    return { ...row, slots: await this.listSlots(row.id) };
  },

  async findDetailBySlug(slug: string): Promise<OpdScheduleDetail | undefined> {
    const [row] = await this.baseDetailQuery().where(eq(opdSchedulesTable.slug, slug));
    if (!row) return undefined;
    return { ...row, slots: await this.listSlots(row.id) };
  },

  async list(): Promise<OpdScheduleDetail[]> {
    const rows = await this.baseDetailQuery().orderBy(desc(opdSchedulesTable.createdAt));
    return this.attachSlots(rows);
  },

  async listPublished(): Promise<OpdScheduleDetail[]> {
    const rows = await this.baseDetailQuery()
      .where(eq(opdSchedulesTable.status, "published"))
      .orderBy(desc(opdSchedulesTable.createdAt));
    return this.attachSlots(rows);
  },

  async listByHospital(
    hospitalId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<OpdScheduleDetail[]> {
    const conditions = [eq(opdSchedulesTable.hospitalId, hospitalId)];
    if (options.publishedOnly) {
      conditions.push(eq(opdSchedulesTable.status, "published"));
    }

    const rows = await this.baseDetailQuery()
      .where(and(...conditions))
      .orderBy(desc(opdSchedulesTable.createdAt));
    return this.attachSlots(rows);
  },

  async listByDepartment(
    departmentId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<OpdScheduleDetail[]> {
    const conditions = [eq(opdSchedulesTable.departmentId, departmentId)];
    if (options.publishedOnly) {
      conditions.push(eq(opdSchedulesTable.status, "published"));
    }

    const rows = await this.baseDetailQuery()
      .where(and(...conditions))
      .orderBy(desc(opdSchedulesTable.createdAt));
    return this.attachSlots(rows);
  },

  async listByDoctorAffiliation(
    doctorAffiliationId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<OpdScheduleDetail[]> {
    const conditions = [eq(opdSchedulesTable.doctorAffiliationId, doctorAffiliationId)];
    if (options.publishedOnly) {
      conditions.push(eq(opdSchedulesTable.status, "published"));
    }

    const rows = await this.baseDetailQuery()
      .where(and(...conditions))
      .orderBy(desc(opdSchedulesTable.createdAt));
    return this.attachSlots(rows);
  },

  async listSlots(opdScheduleId: number): Promise<OpdScheduleSlot[]> {
    return db
      .select()
      .from(opdScheduleSlotsTable)
      .where(eq(opdScheduleSlotsTable.opdScheduleId, opdScheduleId))
      .orderBy(opdScheduleSlotsTable.dayOfWeek, opdScheduleSlotsTable.startTime);
  },

  /** Replaces the full set of slots an OPD schedule has. */
  async setSlots(
    opdScheduleId: number,
    slots: SetOpdScheduleSlotInput[],
  ): Promise<OpdScheduleSlot[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(opdScheduleSlotsTable)
        .where(eq(opdScheduleSlotsTable.opdScheduleId, opdScheduleId));

      if (slots.length > 0) {
        await tx.insert(opdScheduleSlotsTable).values(
          slots.map((slot) => ({
            opdScheduleId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        );
      }
    });

    return this.listSlots(opdScheduleId);
  },

  baseDetailQuery() {
    return db
      .select(detailColumns)
      .from(opdSchedulesTable)
      .innerJoin(hospitalsTable, eq(opdSchedulesTable.hospitalId, hospitalsTable.id))
      .leftJoin(departmentsTable, eq(opdSchedulesTable.departmentId, departmentsTable.id))
      .leftJoin(
        doctorAffiliationsTable,
        eq(opdSchedulesTable.doctorAffiliationId, doctorAffiliationsTable.id),
      )
      .leftJoin(doctorsTable, eq(doctorAffiliationsTable.doctorId, doctorsTable.id))
      .leftJoin(hospitalSourcesTable, eq(opdSchedulesTable.sourceId, hospitalSourcesTable.id));
  },

  async attachSlots(rows: Omit<OpdScheduleDetail, "slots">[]): Promise<OpdScheduleDetail[]> {
    return Promise.all(rows.map(async (row) => ({ ...row, slots: await this.listSlots(row.id) })));
  },
};

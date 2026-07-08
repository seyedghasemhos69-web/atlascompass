import { eq, desc } from "drizzle-orm";
import {
  db,
  registrationGuidanceTable,
  hospitalSourcesTable,
  hospitalsTable,
  opdSchedulesTable,
  type InsertRegistrationGuidance,
  type UpdateRegistrationGuidance,
} from "@workspace/db";

export type RegistrationGuidanceDetail = {
  id: number;
  hospitalId: number | null;
  hospitalName: string | null;
  hospitalSlug: string | null;
  opdScheduleId: number | null;
  opdScheduleTitle: string | null;
  opdScheduleSlug: string | null;
  registrationTiming: string;
  counterLocation: string | null;
  walkInAllowed: boolean;
  onlineRegistrationAvailable: boolean;
  onlinePortalUrl: string | null;
  documentsRequired: string | null;
  firstVisitInstructions: string | null;
  followUpVisitInstructions: string | null;
  patientTips: string | null;
  status: string;
  verified: boolean;
  lastVerifiedAt: Date | null;
  // Evidence tracking — ATLAS-012 Milestone B.
  sourceId: number | null;
  evidenceNote: string | null;
  sourceName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

const detailColumns = {
  id: registrationGuidanceTable.id,
  hospitalId: registrationGuidanceTable.hospitalId,
  hospitalName: hospitalsTable.name,
  hospitalSlug: hospitalsTable.slug,
  opdScheduleId: registrationGuidanceTable.opdScheduleId,
  opdScheduleTitle: opdSchedulesTable.title,
  opdScheduleSlug: opdSchedulesTable.slug,
  registrationTiming: registrationGuidanceTable.registrationTiming,
  counterLocation: registrationGuidanceTable.counterLocation,
  walkInAllowed: registrationGuidanceTable.walkInAllowed,
  onlineRegistrationAvailable: registrationGuidanceTable.onlineRegistrationAvailable,
  onlinePortalUrl: registrationGuidanceTable.onlinePortalUrl,
  documentsRequired: registrationGuidanceTable.documentsRequired,
  firstVisitInstructions: registrationGuidanceTable.firstVisitInstructions,
  followUpVisitInstructions: registrationGuidanceTable.followUpVisitInstructions,
  patientTips: registrationGuidanceTable.patientTips,
  status: registrationGuidanceTable.status,
  verified: registrationGuidanceTable.verified,
  lastVerifiedAt: registrationGuidanceTable.lastVerifiedAt,
  sourceId: registrationGuidanceTable.sourceId,
  evidenceNote: registrationGuidanceTable.evidenceNote,
  sourceName: hospitalSourcesTable.displayName,
  createdAt: registrationGuidanceTable.createdAt,
  updatedAt: registrationGuidanceTable.updatedAt,
};

/**
 * Data-access layer for the Registration Guidance entity. Intentionally
 * thin: no business logic (e.g. the "exactly one of hospitalId/
 * opdScheduleId" rule lives in validators/routes, not here), no
 * whole-row-precedence fallback resolution (that lives in the atlas-next
 * data layer, since it spans a hospital lookup + an opd-schedule lookup
 * that this API intentionally keeps as two separate, composable
 * endpoints), no search ranking, no caching.
 */
export const RegistrationGuidanceRepository = {
  async create(data: InsertRegistrationGuidance) {
    const [guidance] = await db.insert(registrationGuidanceTable).values(data).returning();
    return guidance;
  },

  async update(
    id: number,
    data: UpdateRegistrationGuidance,
  ): Promise<RegistrationGuidanceDetail | undefined> {
    const [updated] = await db
      .update(registrationGuidanceTable)
      .set(data)
      .where(eq(registrationGuidanceTable.id, id))
      .returning();
    if (!updated) return undefined;
    return this.findDetailById(id);
  },

  async delete(id: number) {
    const [guidance] = await db
      .delete(registrationGuidanceTable)
      .where(eq(registrationGuidanceTable.id, id))
      .returning();
    return guidance;
  },

  async findRawById(id: number) {
    const [guidance] = await db
      .select()
      .from(registrationGuidanceTable)
      .where(eq(registrationGuidanceTable.id, id));
    return guidance;
  },

  async findDetailById(id: number): Promise<RegistrationGuidanceDetail | undefined> {
    const [row] = await this.baseDetailQuery().where(eq(registrationGuidanceTable.id, id));
    return row;
  },

  async findDetailByHospitalId(
    hospitalId: number,
  ): Promise<RegistrationGuidanceDetail | undefined> {
    const [row] = await this.baseDetailQuery().where(
      eq(registrationGuidanceTable.hospitalId, hospitalId),
    );
    return row;
  },

  async findDetailByOpdScheduleId(
    opdScheduleId: number,
  ): Promise<RegistrationGuidanceDetail | undefined> {
    const [row] = await this.baseDetailQuery().where(
      eq(registrationGuidanceTable.opdScheduleId, opdScheduleId),
    );
    return row;
  },

  async list(): Promise<RegistrationGuidanceDetail[]> {
    return this.baseDetailQuery().orderBy(desc(registrationGuidanceTable.createdAt));
  },

  baseDetailQuery() {
    return db
      .select(detailColumns)
      .from(registrationGuidanceTable)
      .leftJoin(hospitalsTable, eq(registrationGuidanceTable.hospitalId, hospitalsTable.id))
      .leftJoin(
        opdSchedulesTable,
        eq(registrationGuidanceTable.opdScheduleId, opdSchedulesTable.id),
      )
      .leftJoin(
        hospitalSourcesTable,
        eq(registrationGuidanceTable.sourceId, hospitalSourcesTable.id),
      );
  },
};

import { eq, and, desc, inArray } from "drizzle-orm";
import {
  db,
  facilitiesTable,
  hospitalFacilitiesTable,
  hospitalsTable,
  type Facility,
  type InsertFacility,
  type UpdateFacility,
  type Hospital,
} from "@workspace/db";

/**
 * Data-access layer for the Facility entity and its many-to-many
 * relationship to hospitals. Intentionally thin: no business logic, no
 * search ranking, no caching. Callers (routes) are responsible for
 * validation and any orchestration.
 */
export const FacilityRepository = {
  async create(data: InsertFacility & { slug: string }): Promise<Facility> {
    const [facility] = await db.insert(facilitiesTable).values(data).returning();
    return facility;
  },

  async update(id: number, data: UpdateFacility): Promise<Facility | undefined> {
    const [facility] = await db
      .update(facilitiesTable)
      .set(data)
      .where(eq(facilitiesTable.id, id))
      .returning();
    return facility;
  },

  async delete(id: number): Promise<Facility | undefined> {
    const [facility] = await db.delete(facilitiesTable).where(eq(facilitiesTable.id, id)).returning();
    return facility;
  },

  async findById(id: number): Promise<Facility | undefined> {
    const [facility] = await db.select().from(facilitiesTable).where(eq(facilitiesTable.id, id));
    return facility;
  },

  async findBySlug(slug: string): Promise<Facility | undefined> {
    const [facility] = await db.select().from(facilitiesTable).where(eq(facilitiesTable.slug, slug));
    return facility;
  },

  async list(): Promise<Facility[]> {
    return db.select().from(facilitiesTable).orderBy(desc(facilitiesTable.createdAt));
  },

  async listPublished(): Promise<Facility[]> {
    return db
      .select()
      .from(facilitiesTable)
      .where(eq(facilitiesTable.status, "published"))
      .orderBy(desc(facilitiesTable.createdAt));
  },

  async listByHospital(
    hospitalId: number,
    options: { publishedOnly?: boolean } = {},
  ): Promise<Facility[]> {
    const conditions = [eq(hospitalFacilitiesTable.hospitalId, hospitalId)];
    if (options.publishedOnly) {
      conditions.push(eq(facilitiesTable.status, "published"));
    }

    const rows = await db
      .select({ facility: facilitiesTable })
      .from(hospitalFacilitiesTable)
      .innerJoin(facilitiesTable, eq(hospitalFacilitiesTable.facilityId, facilitiesTable.id))
      .where(and(...conditions))
      .orderBy(desc(facilitiesTable.createdAt));

    return rows.map((row) => row.facility);
  },

  async listHospitalsForFacility(facilityId: number): Promise<Hospital[]> {
    const rows = await db
      .select({ hospital: hospitalsTable })
      .from(hospitalFacilitiesTable)
      .innerJoin(hospitalsTable, eq(hospitalFacilitiesTable.hospitalId, hospitalsTable.id))
      .where(eq(hospitalFacilitiesTable.facilityId, facilityId))
      .orderBy(hospitalsTable.name);

    return rows.map((row) => row.hospital);
  },

  /** Replaces the full set of hospitals a facility is associated with. */
  async setHospitalsForFacility(facilityId: number, hospitalIds: number[]): Promise<Hospital[]> {
    await db.transaction(async (tx) => {
      await tx
        .delete(hospitalFacilitiesTable)
        .where(eq(hospitalFacilitiesTable.facilityId, facilityId));

      if (hospitalIds.length > 0) {
        await tx
          .insert(hospitalFacilitiesTable)
          .values(hospitalIds.map((hospitalId) => ({ facilityId, hospitalId })))
          .onConflictDoNothing();
      }
    });

    return this.listHospitalsForFacility(facilityId);
  },

  async findHospitalsByIds(hospitalIds: number[]): Promise<Hospital[]> {
    if (hospitalIds.length === 0) return [];
    return db.select().from(hospitalsTable).where(inArray(hospitalsTable.id, hospitalIds));
  },
};

// TODO(Capability-006+): a future canonical Procedure/Service entity (MRI,
// CT Scan, Dialysis, etc.) should get its own repository following this
// same pattern rather than being folded into FacilityRepository.

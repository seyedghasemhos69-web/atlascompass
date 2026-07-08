// Editorial Repository — ATLAS-011 M5
//
// Aggregates verification data across all entity types to produce the
// Today's Work editorial queue. All urgency computation is done in-process
// using the Cadence Engine (never in SQL) so cadence constants live in one
// place only.
//
// Query strategy: one query per entity type (8 total), run in parallel via
// Promise.all. Results grouped by hospitalId in memory. This is O(entity
// types), not O(hospitals × entity types), and is cache-friendly for small
// to medium hospital counts.

import { eq, isNotNull } from "drizzle-orm";
import {
  db,
  hospitalsTable,
  departmentsTable,
  hospitalDepartmentsTable,
  facilitiesTable,
  hospitalFacilitiesTable,
  guidesTable,
  hospitalGuidesTable,
  opdSchedulesTable,
  registrationGuidanceTable,
  doctorAffiliationsTable,
  doctorsTable,
} from "@workspace/db";
import {
  computeUrgency,
  worstUrgency,
  type EntityType,
  type UrgencyLevel,
} from "../utils/cadence.js";

type EntityItem = {
  hospitalId: number;
  entityType: EntityType;
  verified: boolean;
  lastVerifiedAt: Date | null;
};

export type EditorialHospitalSummary = {
  hospitalId: number;
  hospitalSlug: string;
  hospitalName: string;
  city: string;
  urgency: UrgencyLevel;
  itemCount: number;
};

export type EditorialQueue = {
  neverVerified: EditorialHospitalSummary[];
  overdue: EditorialHospitalSummary[];
  dueSoon: EditorialHospitalSummary[];
  allCurrentCount: number;
  totalHospitals: number;
};

export const EditorialRepository = {
  async getQueue(): Promise<EditorialQueue> {
    const [
      hospitals,
      deptRows,
      facilityRows,
      guideRows,
      opdRows,
      regHospitalRows,
      regOpdRows,
      affiliationRows,
      doctorRows,
    ] = await Promise.all([
      // Hospital base records
      db
        .select({
          id: hospitalsTable.id,
          slug: hospitalsTable.slug,
          name: hospitalsTable.name,
          city: hospitalsTable.city,
          verified: hospitalsTable.verified,
          lastVerifiedAt: hospitalsTable.lastVerifiedAt,
        })
        .from(hospitalsTable),

      // Departments via many-to-many join
      db
        .select({
          hospitalId: hospitalDepartmentsTable.hospitalId,
          verified: departmentsTable.verified,
          lastVerifiedAt: departmentsTable.lastVerifiedAt,
        })
        .from(departmentsTable)
        .innerJoin(
          hospitalDepartmentsTable,
          eq(departmentsTable.id, hospitalDepartmentsTable.departmentId),
        ),

      // Facilities via many-to-many join
      db
        .select({
          hospitalId: hospitalFacilitiesTable.hospitalId,
          verified: facilitiesTable.verified,
          lastVerifiedAt: facilitiesTable.lastVerifiedAt,
        })
        .from(facilitiesTable)
        .innerJoin(
          hospitalFacilitiesTable,
          eq(facilitiesTable.id, hospitalFacilitiesTable.facilityId),
        ),

      // Guides via many-to-many join
      db
        .select({
          hospitalId: hospitalGuidesTable.hospitalId,
          verified: guidesTable.verified,
          lastVerifiedAt: guidesTable.lastVerifiedAt,
        })
        .from(guidesTable)
        .innerJoin(hospitalGuidesTable, eq(guidesTable.id, hospitalGuidesTable.guideId)),

      // OPD Schedules — direct hospitalId FK
      db
        .select({
          hospitalId: opdSchedulesTable.hospitalId,
          verified: opdSchedulesTable.verified,
          lastVerifiedAt: opdSchedulesTable.lastVerifiedAt,
        })
        .from(opdSchedulesTable)
        .where(isNotNull(opdSchedulesTable.hospitalId)),

      // Registration Guidance — hospital-level rows (hospitalId IS NOT NULL)
      db
        .select({
          hospitalId: registrationGuidanceTable.hospitalId,
          verified: registrationGuidanceTable.verified,
          lastVerifiedAt: registrationGuidanceTable.lastVerifiedAt,
        })
        .from(registrationGuidanceTable)
        .where(isNotNull(registrationGuidanceTable.hospitalId)),

      // Registration Guidance — OPD-schedule-level rows, joined to get hospitalId
      db
        .select({
          hospitalId: opdSchedulesTable.hospitalId,
          verified: registrationGuidanceTable.verified,
          lastVerifiedAt: registrationGuidanceTable.lastVerifiedAt,
        })
        .from(registrationGuidanceTable)
        .innerJoin(
          opdSchedulesTable,
          eq(registrationGuidanceTable.opdScheduleId, opdSchedulesTable.id),
        )
        .where(isNotNull(registrationGuidanceTable.opdScheduleId)),

      // Doctor Affiliations — direct hospitalId FK (verified/lastVerifiedAt added in M1)
      db
        .select({
          hospitalId: doctorAffiliationsTable.hospitalId,
          verified: doctorAffiliationsTable.verified,
          lastVerifiedAt: doctorAffiliationsTable.lastVerifiedAt,
        })
        .from(doctorAffiliationsTable),

      // Doctor base records — via affiliation to resolve hospitalId
      db
        .select({
          hospitalId: doctorAffiliationsTable.hospitalId,
          verified: doctorsTable.verified,
          lastVerifiedAt: doctorsTable.lastVerifiedAt,
        })
        .from(doctorsTable)
        .innerJoin(doctorAffiliationsTable, eq(doctorsTable.id, doctorAffiliationsTable.doctorId)),
    ]);

    // Assemble all entity items with resolved hospitalId and entity type
    const allItems: EntityItem[] = [
      ...deptRows.map((r) => ({
        hospitalId: r.hospitalId,
        entityType: "department" as EntityType,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
      })),
      ...facilityRows.map((r) => ({
        hospitalId: r.hospitalId,
        entityType: "facility" as EntityType,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
      })),
      ...guideRows.map((r) => ({
        hospitalId: r.hospitalId,
        entityType: "guide" as EntityType,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
      })),
      ...opdRows
        .filter((r): r is typeof r & { hospitalId: number } => r.hospitalId !== null)
        .map((r) => ({
          hospitalId: r.hospitalId,
          entityType: "opd_schedule" as EntityType,
          verified: r.verified,
          lastVerifiedAt: r.lastVerifiedAt,
        })),
      ...regHospitalRows
        .filter((r): r is typeof r & { hospitalId: number } => r.hospitalId !== null)
        .map((r) => ({
          hospitalId: r.hospitalId,
          entityType: "registration_guidance" as EntityType,
          verified: r.verified,
          lastVerifiedAt: r.lastVerifiedAt,
        })),
      ...regOpdRows
        .filter((r): r is typeof r & { hospitalId: number } => r.hospitalId !== null)
        .map((r) => ({
          hospitalId: r.hospitalId,
          entityType: "registration_guidance" as EntityType,
          verified: r.verified,
          lastVerifiedAt: r.lastVerifiedAt,
        })),
      ...affiliationRows.map((r) => ({
        hospitalId: r.hospitalId,
        entityType: "doctor_affiliation" as EntityType,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
      })),
      ...doctorRows.map((r) => ({
        hospitalId: r.hospitalId,
        entityType: "doctor" as EntityType,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
      })),
    ];

    // Group entity items by hospitalId
    const byHospital = new Map<number, EntityItem[]>();
    for (const item of allItems) {
      const list = byHospital.get(item.hospitalId);
      if (list) {
        list.push(item);
      } else {
        byHospital.set(item.hospitalId, [item]);
      }
    }

    const neverVerified: EditorialHospitalSummary[] = [];
    const overdue: EditorialHospitalSummary[] = [];
    const dueSoon: EditorialHospitalSummary[] = [];
    let allCurrentCount = 0;

    for (const hospital of hospitals) {
      // Include the hospital base record as its own entity
      const hospitalUrgency = computeUrgency(
        "hospital",
        hospital.verified,
        hospital.lastVerifiedAt,
      );
      const entityItems = byHospital.get(hospital.id) ?? [];

      // Compute urgency for every affiliated entity
      const entityUrgencies: UrgencyLevel[] = entityItems.map((item) =>
        computeUrgency(item.entityType, item.verified, item.lastVerifiedAt),
      );

      const allUrgencies: UrgencyLevel[] = [hospitalUrgency, ...entityUrgencies];
      const worst = worstUrgency(allUrgencies);
      // Count all non-current items (never-verified + overdue + due-soon),
      // not just items at the worst urgency level. This keeps Today's Work
      // consistent with the Hospital Review Page which shows every entity
      // needing attention regardless of which urgency bucket it falls in.
      const itemCount = allUrgencies.filter((u) => u !== "current").length;

      const summary: EditorialHospitalSummary = {
        hospitalId: hospital.id,
        hospitalSlug: hospital.slug,
        hospitalName: hospital.name,
        city: hospital.city,
        urgency: worst,
        itemCount,
      };

      if (worst === "never-verified") {
        neverVerified.push(summary);
      } else if (worst === "overdue") {
        overdue.push(summary);
      } else if (worst === "due-soon") {
        dueSoon.push(summary);
      } else {
        allCurrentCount++;
      }
    }

    // Sort overdue by urgency rank within bucket: most items overdue first
    overdue.sort((a, b) => b.itemCount - a.itemCount);
    // never-verified: alphabetical by name (consistent ordering)
    neverVerified.sort((a, b) => a.hospitalName.localeCompare(b.hospitalName));
    dueSoon.sort((a, b) => a.hospitalName.localeCompare(b.hospitalName));

    return {
      neverVerified,
      overdue,
      dueSoon,
      allCurrentCount,
      totalHospitals: hospitals.length,
    };
  },
};

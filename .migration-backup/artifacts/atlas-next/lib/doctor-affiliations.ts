import { serverEnv } from "@/config/env";
import type { DoctorAffiliation, DoctorAffiliationWithDoctor } from "@workspace/api-client-react";

// Capability-008: Doctor Management — affiliation read access.
//
// Server-side, read-only wrapper around GET /doctors/{id}/affiliations, used
// by the public doctor page's "Practices At" section. Kept separate from
// lib/doctors.ts because it reads a different resource (the
// DoctorAffiliation join, enriched with hospital/department names) rather
// than the Doctor entity itself.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    cache: "no-store",
  });
}

/**
 * Lists every doctor affiliation across the whole system, enriched with
 * the doctor's own name/slug. Used by the OPD Schedule admin page to pick
 * a doctorAffiliationId without a per-doctor round trip. Never throws —
 * degrades to an empty list so the admin form can still render (just
 * without doctor-affiliation options).
 */
export async function listAllDoctorAffiliations(): Promise<DoctorAffiliationWithDoctor[]> {
  try {
    const res = await fetchFromApi("/doctor-affiliations");
    if (!res.ok) {
      console.error(
        `[lib/doctor-affiliations] listAllDoctorAffiliations failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as DoctorAffiliationWithDoctor[];
  } catch (err) {
    console.error("[lib/doctor-affiliations] listAllDoctorAffiliations request failed", err);
    return [];
  }
}

/**
 * Lists a doctor's hospital/department affiliations. Never throws —
 * degrades to an empty list so the public doctor page can render its
 * existing empty-state UI instead of crashing.
 */
export async function listAffiliationsForDoctor(doctorId: number): Promise<DoctorAffiliation[]> {
  try {
    const res = await fetchFromApi(`/doctors/${doctorId}/affiliations`);
    if (!res.ok) {
      console.error(
        `[lib/doctor-affiliations] listAffiliationsForDoctor(${doctorId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as DoctorAffiliation[];
  } catch (err) {
    console.error(
      `[lib/doctor-affiliations] listAffiliationsForDoctor(${doctorId}) request failed`,
      err,
    );
    return [];
  }
}

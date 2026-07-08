import { serverEnv } from "@/config/env";
import type { OpdSchedule } from "@workspace/api-client-react";

// Capability-009 (ATLAS-009): OPD Schedule Management.
//
// Server-side, read-only data access for public OPD schedule pages and OPD
// schedule sections embedded in other pages (hospital profile, department
// profile, doctor profile, search). This wraps the existing OPD Schedule
// CRUD API (artifacts/api-server) over HTTP rather than duplicating
// query/business logic against the database directly.
//
// Must only be imported from Server Components / server-side code. It
// calls the sibling API server via the shared proxy at
// INTERNAL_API_BASE_URL, which only resolves inside this container's
// server-side network, not from a browser.
//
// An OPD Schedule attaches to a Hospital (required) with an optional
// Department and/or Doctor Affiliation refining it further — see
// docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // OPD schedule data can change at any time via the admin page and no
    // caching layer exists yet, so always read fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists all published OPD schedules. Never throws — on any failure
 * (network error, 5xx, unexpected shape) it logs the failure server-side
 * and returns an empty list, so pages that list OPD schedules (search) can
 * always render their existing empty-state UI instead of crashing.
 */
export async function listPublishedOpdSchedules(): Promise<OpdSchedule[]> {
  try {
    const res = await fetchFromApi("/opd-schedules/published");
    if (!res.ok) {
      console.error(
        `[lib/opd-schedules] listPublishedOpdSchedules failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as OpdSchedule[];
  } catch (err) {
    console.error("[lib/opd-schedules] listPublishedOpdSchedules request failed", err);
    return [];
  }
}

/**
 * Lists published OPD schedules for a given hospital. Never throws —
 * degrades to an empty list so the Hospital Profile page can fall back to
 * its existing empty-state UI.
 */
export async function listPublishedOpdSchedulesForHospital(
  hospitalId: number,
): Promise<OpdSchedule[]> {
  try {
    const res = await fetchFromApi(`/hospitals/${hospitalId}/opd-schedules`);
    if (!res.ok) {
      console.error(
        `[lib/opd-schedules] listPublishedOpdSchedulesForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as OpdSchedule[];
  } catch (err) {
    console.error(
      `[lib/opd-schedules] listPublishedOpdSchedulesForHospital(${hospitalId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists published OPD schedules for a given department. Never throws —
 * degrades to an empty list so the Department page can hide the section.
 */
export async function listPublishedOpdSchedulesForDepartment(
  departmentId: number,
): Promise<OpdSchedule[]> {
  try {
    const res = await fetchFromApi(`/departments/${departmentId}/opd-schedules`);
    if (!res.ok) {
      console.error(
        `[lib/opd-schedules] listPublishedOpdSchedulesForDepartment(${departmentId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as OpdSchedule[];
  } catch (err) {
    console.error(
      `[lib/opd-schedules] listPublishedOpdSchedulesForDepartment(${departmentId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists published OPD schedules for a specific doctor affiliation. Never
 * throws — degrades to an empty list so the Doctor page can hide the
 * section.
 */
export async function listPublishedOpdSchedulesForDoctorAffiliation(
  doctorAffiliationId: number,
): Promise<OpdSchedule[]> {
  try {
    const res = await fetchFromApi(`/doctor-affiliations/${doctorAffiliationId}/opd-schedules`);
    if (!res.ok) {
      console.error(
        `[lib/opd-schedules] listPublishedOpdSchedulesForDoctorAffiliation(${doctorAffiliationId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as OpdSchedule[];
  } catch (err) {
    console.error(
      `[lib/opd-schedules] listPublishedOpdSchedulesForDoctorAffiliation(${doctorAffiliationId}) request failed`,
      err,
    );
    return [];
  }
}

export class OpdScheduleLookupError extends Error {}

/**
 * Looks up a single OPD schedule by slug.
 *
 * - Returns `null` when the schedule genuinely does not exist (404), or
 *   when it exists but is not published — the caller should render
 *   Next.js's `notFound()` in both cases, since unpublished schedules have
 *   no public page.
 * - Throws `OpdScheduleLookupError` for anything else (network failure,
 *   5xx, unexpected response) — the caller should let this propagate to
 *   its nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedOpdScheduleBySlug(slug: string): Promise<OpdSchedule | null> {
  const res = await fetchFromApi(`/opd-schedules/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new OpdScheduleLookupError(
      `Failed to load OPD schedule "${slug}" (status ${res.status})`,
    );
  }

  const schedule = (await res.json()) as OpdSchedule;
  return schedule.status === "published" ? schedule : null;
}

// Out of scope for Capability-009: appointment booking, patient
// queue/token numbers, calendar recurrence, holiday overrides, doctor
// leave, weekly rotation, and notifications.

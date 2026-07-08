import { serverEnv } from "@/config/env";
import type { Doctor, AffiliatedDoctor } from "@workspace/api-client-react";

// Capability-008: Doctor Management.
//
// Server-side, read-only data access for public doctor pages and doctor
// sections embedded in other pages (hospital profile, department profile,
// search). This is intentionally NOT a second repository layer — it wraps
// the existing Doctor CRUD API (artifacts/api-server) over HTTP rather than
// duplicating query/business logic against the database directly. The API
// server + its DoctorRepository remain the single source of truth.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.
//
// A Doctor is a standalone entity — not owned by a Hospital or Department.
// Its practice context (which hospital, which department, designation
// there) comes from the DoctorAffiliation join, surfaced here as
// AffiliatedDoctor for hospital/department page listings.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Doctor data can change at any time via the admin page and no caching
    // layer exists yet (out of scope for Capability-008), so always read
    // fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists all published doctors. Never throws — on any failure (network
 * error, 5xx, unexpected shape) it logs the failure server-side and
 * returns an empty list, so pages that list doctors (search) can always
 * render their existing empty-state UI instead of crashing.
 */
export async function listPublishedDoctors(): Promise<Doctor[]> {
  try {
    const res = await fetchFromApi("/doctors/published");
    if (!res.ok) {
      console.error(`[lib/doctors] listPublishedDoctors failed with status ${res.status}`);
      return [];
    }
    return (await res.json()) as Doctor[];
  } catch (err) {
    console.error("[lib/doctors] listPublishedDoctors request failed", err);
    return [];
  }
}

/**
 * Lists published doctors affiliated with a given hospital, enriched with
 * that specific affiliation's designation/department. Never throws —
 * degrades to an empty list so the Hospital Profile page can fall back to
 * its existing empty-state UI.
 */
export async function listPublishedDoctorsForHospital(
  hospitalId: number,
): Promise<AffiliatedDoctor[]> {
  try {
    const res = await fetchFromApi(`/hospitals/${hospitalId}/doctors`);
    if (!res.ok) {
      console.error(
        `[lib/doctors] listPublishedDoctorsForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as AffiliatedDoctor[];
  } catch (err) {
    console.error(
      `[lib/doctors] listPublishedDoctorsForHospital(${hospitalId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists published doctors affiliated with a given department, enriched
 * with that specific affiliation's designation/hospital. Never throws —
 * degrades to an empty list so the Department page can hide the section.
 */
export async function listPublishedDoctorsForDepartment(
  departmentId: number,
): Promise<AffiliatedDoctor[]> {
  try {
    const res = await fetchFromApi(`/departments/${departmentId}/doctors`);
    if (!res.ok) {
      console.error(
        `[lib/doctors] listPublishedDoctorsForDepartment(${departmentId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as AffiliatedDoctor[];
  } catch (err) {
    console.error(
      `[lib/doctors] listPublishedDoctorsForDepartment(${departmentId}) request failed`,
      err,
    );
    return [];
  }
}

export class DoctorLookupError extends Error {}

/**
 * Looks up a single doctor by slug.
 *
 * - Returns `null` when the doctor genuinely does not exist (404), or when
 *   it exists but is not published — the caller should render Next.js's
 *   `notFound()` in both cases, since unpublished doctors have no public
 *   page.
 * - Throws `DoctorLookupError` for anything else (network failure, 5xx,
 *   unexpected response) — the caller should let this propagate to its
 *   nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedDoctorBySlug(slug: string): Promise<Doctor | null> {
  const res = await fetchFromApi(`/doctors/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new DoctorLookupError(`Failed to load doctor "${slug}" (status ${res.status})`);
  }

  const doctor = (await res.json()) as Doctor;
  return doctor.status === "published" ? doctor : null;
}

// TODO(Capability-009+): OPD schedules will attach to a specific
// DoctorAffiliation (doctor+hospital+department), not to the Doctor entity
// directly — add a dedicated function here rather than inventing that
// relationship inline in a page component.

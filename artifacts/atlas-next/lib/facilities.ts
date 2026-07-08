import { serverEnv } from "@/config/env";
import type { Facility, Hospital } from "@workspace/api-client-react";

// Capability-005: Facility Management.
//
// Server-side, read-only data access for public facility pages and
// facility sections embedded in other pages (hospital profile, homepage,
// search). This is intentionally NOT a second repository layer — it wraps
// the existing Facility CRUD API (artifacts/api-server) over HTTP rather
// than duplicating query/business logic against the database directly. The
// API server + its FacilityRepository remain the single source of truth.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Facility data can change at any time via the admin page and no
    // caching layer exists yet (out of scope for Capability-005), so
    // always read fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists published facilities. Never throws — on any failure (network
 * error, 5xx, unexpected shape) it logs the failure server-side and
 * returns an empty list, so pages that list facilities (homepage, search,
 * hospital profile) can always render their existing empty-state UI
 * instead of crashing.
 */
export async function listPublishedFacilities(): Promise<Facility[]> {
  try {
    const res = await fetchFromApi("/facilities/published");
    if (!res.ok) {
      console.error(`[lib/facilities] listPublishedFacilities failed with status ${res.status}`);
      return [];
    }
    return (await res.json()) as Facility[];
  } catch (err) {
    console.error("[lib/facilities] listPublishedFacilities request failed", err);
    return [];
  }
}

/**
 * Returns the most recently published facilities, for the homepage's
 * "Popular Facilities" section.
 */
export async function listLatestPublishedFacilities(limit: number): Promise<Facility[]> {
  const facilities = await listPublishedFacilities();
  return [...facilities]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

/**
 * Lists published facilities associated with a given hospital. Never
 * throws — degrades to an empty list so the Hospital Profile page can fall
 * back to its existing placeholder state.
 */
export async function listPublishedFacilitiesForHospital(hospitalId: number): Promise<Facility[]> {
  try {
    const res = await fetchFromApi(`/hospitals/${hospitalId}/facilities`);
    if (!res.ok) {
      console.error(
        `[lib/facilities] listPublishedFacilitiesForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Facility[];
  } catch (err) {
    console.error(
      `[lib/facilities] listPublishedFacilitiesForHospital(${hospitalId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists hospitals associated with a facility (for the public facility
 * page's "Available At" section). Never throws — degrades to an empty
 * list.
 */
export async function listHospitalsForFacility(facilityId: number): Promise<Hospital[]> {
  try {
    const res = await fetchFromApi(`/facilities/${facilityId}/hospitals`);
    if (!res.ok) {
      console.error(
        `[lib/facilities] listHospitalsForFacility(${facilityId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Hospital[];
  } catch (err) {
    console.error(`[lib/facilities] listHospitalsForFacility(${facilityId}) request failed`, err);
    return [];
  }
}

export class FacilityLookupError extends Error {}

/**
 * Looks up a single facility by slug.
 *
 * - Returns `null` when the facility genuinely does not exist (404), or
 *   when it exists but is not published — the caller should render
 *   Next.js's `notFound()` in both cases, since unpublished facilities
 *   have no public page.
 * - Throws `FacilityLookupError` for anything else (network failure, 5xx,
 *   unexpected response) — the caller should let this propagate to its
 *   nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedFacilityBySlug(slug: string): Promise<Facility | null> {
  const res = await fetchFromApi(`/facilities/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new FacilityLookupError(`Failed to load facility "${slug}" (status ${res.status})`);
  }

  const facility = (await res.json()) as Facility;
  return facility.status === "published" ? facility : null;
}

// TODO(Capability-006+): a future canonical Procedure/Service entity (MRI,
// CT Scan, Dialysis, etc.) should get its own lib/ module following this
// same pattern rather than being folded into lib/facilities.ts.

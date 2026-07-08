import { serverEnv } from "@/config/env";
import type { Hospital } from "@workspace/api-client-react";

// Capability-002: Public Hospital Integration.
//
// Server-side, read-only data access for public hospital pages. This is
// intentionally NOT a second repository layer — it wraps the existing
// Hospital CRUD API (Capability-001, artifacts/api-server) over HTTP rather
// than duplicating query/business logic against the database directly. The
// API server + its HospitalRepository remain the single source of truth.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Hospital data can change at any time via the admin page and no
    // caching layer exists yet (out of scope for Capability-002), so
    // always read fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists all hospitals. Never throws — on any failure (network error, 5xx,
 * unexpected shape) it logs the failure server-side and returns an empty
 * list, so pages that list hospitals (homepage, search) can always render
 * their existing empty-state UI instead of crashing.
 */
export async function listHospitals(): Promise<Hospital[]> {
  try {
    const res = await fetchFromApi("/hospitals");
    if (!res.ok) {
      console.error(`[lib/hospitals] listHospitals failed with status ${res.status}`);
      return [];
    }
    return (await res.json()) as Hospital[];
  } catch (err) {
    console.error("[lib/hospitals] listHospitals request failed", err);
    return [];
  }
}

/**
 * Returns the most recently added hospitals, for the homepage's "Featured
 * Hospitals" section. There is no curation/featuring concept in the
 * backend yet (out of scope for Capability-002) — recency is a reasonable
 * stand-in until a real featuring mechanism is designed. See the
 * integration-points summary for this TODO.
 */
export async function listFeaturedHospitals(limit: number): Promise<Hospital[]> {
  const hospitals = await listHospitals();
  return [...hospitals]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export class HospitalLookupError extends Error {}

/**
 * Looks up a single hospital by slug.
 *
 * - Returns `null` when the hospital genuinely does not exist (404) — the
 *   caller should render Next.js's `notFound()`.
 * - Throws `HospitalLookupError` for anything else (network failure, 5xx,
 *   unexpected response) — the caller should let this propagate to its
 *   nearest `error.tsx` boundary rather than swallow it, so unexpected
 *   backend errors are visible (with no stack trace ever shown to users)
 *   instead of silently rendering an empty/misleading page.
 */
export async function getHospitalBySlug(slug: string): Promise<Hospital | null> {
  const res = await fetchFromApi(`/hospitals/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new HospitalLookupError(`Failed to load hospital "${slug}" (status ${res.status})`);
  }

  return (await res.json()) as Hospital;
}

// TODO(Capability-003+): once departments/doctors/OPD schedules exist as
// their own entities, add sibling functions here (e.g.
// listDepartmentsForHospital(hospitalId)) that follow the same pattern —
// thin HTTP wrappers around their own CRUD APIs, not new business logic.

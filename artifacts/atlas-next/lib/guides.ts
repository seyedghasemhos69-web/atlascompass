import { serverEnv } from "@/config/env";
import type { Guide, Hospital } from "@workspace/api-client-react";

// Capability-003: Guide Management.
//
// Server-side, read-only data access for public guide pages and guide
// sections embedded in other pages (hospital profile, homepage, search).
// This is intentionally NOT a second repository layer — it wraps the
// existing Guide CRUD API (artifacts/api-server) over HTTP rather than
// duplicating query/business logic against the database directly. The API
// server + its GuideRepository remain the single source of truth.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Guide data can change at any time via the admin page and no caching
    // layer exists yet (out of scope for Capability-003), so always read
    // fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists published guides. Never throws — on any failure (network error,
 * 5xx, unexpected shape) it logs the failure server-side and returns an
 * empty list, so pages that list guides (homepage, search, hospital
 * profile) can always render their existing empty-state UI instead of
 * crashing.
 */
export async function listPublishedGuides(): Promise<Guide[]> {
  try {
    const res = await fetchFromApi("/guides/published");
    if (!res.ok) {
      console.error(`[lib/guides] listPublishedGuides failed with status ${res.status}`);
      return [];
    }
    return (await res.json()) as Guide[];
  } catch (err) {
    console.error("[lib/guides] listPublishedGuides request failed", err);
    return [];
  }
}

/**
 * Returns the most recently published guides, for the homepage's
 * "Healthcare Guides" section.
 */
export async function listLatestPublishedGuides(limit: number): Promise<Guide[]> {
  const guides = await listPublishedGuides();
  return [...guides]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

/**
 * Lists published guides associated with a given hospital. Never throws —
 * degrades to an empty list so the Hospital Profile page can fall back to
 * its existing placeholder state.
 */
export async function listPublishedGuidesForHospital(hospitalId: number): Promise<Guide[]> {
  try {
    const res = await fetchFromApi(`/hospitals/${hospitalId}/guides/published`);
    if (!res.ok) {
      console.error(
        `[lib/guides] listPublishedGuidesForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Guide[];
  } catch (err) {
    console.error(`[lib/guides] listPublishedGuidesForHospital(${hospitalId}) request failed`, err);
    return [];
  }
}

/**
 * Lists hospitals associated with a guide (for the public guide page's
 * "Related Hospitals" section). Never throws — degrades to an empty list.
 */
export async function listHospitalsForGuide(guideId: number): Promise<Hospital[]> {
  try {
    const res = await fetchFromApi(`/guides/${guideId}/hospitals`);
    if (!res.ok) {
      console.error(
        `[lib/guides] listHospitalsForGuide(${guideId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Hospital[];
  } catch (err) {
    console.error(`[lib/guides] listHospitalsForGuide(${guideId}) request failed`, err);
    return [];
  }
}

export class GuideLookupError extends Error {}

/**
 * Looks up a single guide by slug.
 *
 * - Returns `null` when the guide genuinely does not exist (404), or when
 *   it exists but is not published — the caller should render Next.js's
 *   `notFound()` in both cases, since unpublished guides have no public
 *   page.
 * - Throws `GuideLookupError` for anything else (network failure, 5xx,
 *   unexpected response) — the caller should let this propagate to its
 *   nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedGuideBySlug(slug: string): Promise<Guide | null> {
  const res = await fetchFromApi(`/guides/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new GuideLookupError(`Failed to load guide "${slug}" (status ${res.status})`);
  }

  const guide = (await res.json()) as Guide;
  return guide.status === "published" ? guide : null;
}

// TODO(Capability-004+): "Related Guides" on the public guide page is a
// placeholder by design (see spec Phase 7) — once a real relatedness
// concept exists (shared category, explicit curation, etc.), add a
// dedicated function here rather than inventing ranking logic inline in a
// page component.

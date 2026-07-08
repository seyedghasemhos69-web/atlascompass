import { serverEnv } from "@/config/env";
import type { Department, Guide, MedicalKnowledge } from "@workspace/api-client-react";

// Capability-006: Medical Knowledge.
//
// Server-side, read-only data access for public medical knowledge pages
// and the Search integration. This is intentionally NOT a second
// repository layer — it wraps the existing Medical Knowledge CRUD API
// (artifacts/api-server) over HTTP rather than duplicating query/business
// logic against the database directly. The API server + its
// MedicalKnowledgeRepository remain the single source of truth.
//
// Medical Knowledge is EDUCATIONAL INFORMATION ONLY — no patient data,
// report values, or diagnosis is ever fetched or rendered here. It is
// intentionally NOT integrated into the Homepage or Hospital pages (only
// Search integration is in scope for Capability-006) and has no
// relationship to Hospital at all — only to Department and Guide.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Medical knowledge data can change at any time via the admin page and
    // no caching layer exists yet (out of scope for Capability-006), so
    // always read fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists published medical knowledge entries. Never throws — on any failure
 * (network error, 5xx, unexpected shape) it logs the failure server-side
 * and returns an empty list, so pages that list medical knowledge (only
 * Search, currently) can always render their existing empty-state UI
 * instead of crashing.
 */
export async function listPublishedMedicalKnowledge(): Promise<MedicalKnowledge[]> {
  try {
    const res = await fetchFromApi("/medical-knowledge/published");
    if (!res.ok) {
      console.error(
        `[lib/medical-knowledge] listPublishedMedicalKnowledge failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as MedicalKnowledge[];
  } catch (err) {
    console.error("[lib/medical-knowledge] listPublishedMedicalKnowledge request failed", err);
    return [];
  }
}

/**
 * Lists departments associated with a medical knowledge entry. Never
 * throws — degrades to an empty list.
 */
export async function listDepartmentsForKnowledge(
  medicalKnowledgeId: number,
): Promise<Department[]> {
  try {
    const res = await fetchFromApi(`/medical-knowledge/${medicalKnowledgeId}/departments`);
    if (!res.ok) {
      console.error(
        `[lib/medical-knowledge] listDepartmentsForKnowledge(${medicalKnowledgeId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Department[];
  } catch (err) {
    console.error(
      `[lib/medical-knowledge] listDepartmentsForKnowledge(${medicalKnowledgeId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists guides associated with a medical knowledge entry. Never throws —
 * degrades to an empty list.
 */
export async function listGuidesForKnowledge(medicalKnowledgeId: number): Promise<Guide[]> {
  try {
    const res = await fetchFromApi(`/medical-knowledge/${medicalKnowledgeId}/guides`);
    if (!res.ok) {
      console.error(
        `[lib/medical-knowledge] listGuidesForKnowledge(${medicalKnowledgeId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Guide[];
  } catch (err) {
    console.error(
      `[lib/medical-knowledge] listGuidesForKnowledge(${medicalKnowledgeId}) request failed`,
      err,
    );
    return [];
  }
}

export class MedicalKnowledgeLookupError extends Error {}

/**
 * Looks up a single medical knowledge entry by slug.
 *
 * - Returns `null` when the entry genuinely does not exist (404), or when
 *   it exists but is not published — the caller should render Next.js's
 *   `notFound()` in both cases, since unpublished entries have no public
 *   page.
 * - Throws `MedicalKnowledgeLookupError` for anything else (network
 *   failure, 5xx, unexpected response) — the caller should let this
 *   propagate to its nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedMedicalKnowledgeBySlug(
  slug: string,
): Promise<MedicalKnowledge | null> {
  const res = await fetchFromApi(`/medical-knowledge/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new MedicalKnowledgeLookupError(
      `Failed to load medical knowledge entry "${slug}" (status ${res.status})`,
    );
  }

  const entry = (await res.json()) as MedicalKnowledge;
  return entry.status === "published" ? entry : null;
}

// TODO(Capability-007+): Homepage and Hospital-profile integration for
// Medical Knowledge are explicitly out of scope for Capability-006 — do
// not add sections for it to those pages without a new capability request.

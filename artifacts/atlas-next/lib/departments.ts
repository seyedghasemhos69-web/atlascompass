import { serverEnv } from "@/config/env";
import type { Department, Hospital } from "@workspace/api-client-react";

// Capability-004: Department Management.
//
// Server-side, read-only data access for public department pages and
// department sections embedded in other pages (hospital profile, homepage,
// search). This is intentionally NOT a second repository layer — it wraps
// the existing Department CRUD API (artifacts/api-server) over HTTP rather
// than duplicating query/business logic against the database directly. The
// API server + its DepartmentRepository remain the single source of truth.
//
// Must only be imported from Server Components / server-side code (route
// handlers, generateMetadata, etc). It calls the sibling API server via the
// shared proxy at INTERNAL_API_BASE_URL, which only resolves inside this
// container's server-side network, not from a browser.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Department data can change at any time via the admin page and no
    // caching layer exists yet (out of scope for Capability-004), so
    // always read fresh from the API server.
    cache: "no-store",
  });
}

/**
 * Lists published departments. Never throws — on any failure (network
 * error, 5xx, unexpected shape) it logs the failure server-side and
 * returns an empty list, so pages that list departments (homepage, search,
 * hospital profile) can always render their existing empty-state UI
 * instead of crashing.
 */
export async function listPublishedDepartments(): Promise<Department[]> {
  try {
    const res = await fetchFromApi("/departments/published");
    if (!res.ok) {
      console.error(`[lib/departments] listPublishedDepartments failed with status ${res.status}`);
      return [];
    }
    return (await res.json()) as Department[];
  } catch (err) {
    console.error("[lib/departments] listPublishedDepartments request failed", err);
    return [];
  }
}

/**
 * Returns the most recently published departments, for the homepage's
 * "Popular Departments" section.
 */
export async function listLatestPublishedDepartments(limit: number): Promise<Department[]> {
  const departments = await listPublishedDepartments();
  return [...departments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

/**
 * Lists published departments associated with a given hospital. Never
 * throws — degrades to an empty list so the Hospital Profile page can fall
 * back to its existing placeholder state.
 */
export async function listPublishedDepartmentsForHospital(
  hospitalId: number,
): Promise<Department[]> {
  try {
    const res = await fetchFromApi(`/hospitals/${hospitalId}/departments`);
    if (!res.ok) {
      console.error(
        `[lib/departments] listPublishedDepartmentsForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Department[];
  } catch (err) {
    console.error(
      `[lib/departments] listPublishedDepartmentsForHospital(${hospitalId}) request failed`,
      err,
    );
    return [];
  }
}

/**
 * Lists hospitals associated with a department (for the public department
 * page's "Available At" section). Never throws — degrades to an empty
 * list.
 */
export async function listHospitalsForDepartment(departmentId: number): Promise<Hospital[]> {
  try {
    const res = await fetchFromApi(`/departments/${departmentId}/hospitals`);
    if (!res.ok) {
      console.error(
        `[lib/departments] listHospitalsForDepartment(${departmentId}) failed with status ${res.status}`,
      );
      return [];
    }
    return (await res.json()) as Hospital[];
  } catch (err) {
    console.error(
      `[lib/departments] listHospitalsForDepartment(${departmentId}) request failed`,
      err,
    );
    return [];
  }
}

export class DepartmentLookupError extends Error {}

/**
 * Looks up a single department by slug.
 *
 * - Returns `null` when the department genuinely does not exist (404), or
 *   when it exists but is not published — the caller should render
 *   Next.js's `notFound()` in both cases, since unpublished departments
 *   have no public page.
 * - Throws `DepartmentLookupError` for anything else (network failure,
 *   5xx, unexpected response) — the caller should let this propagate to
 *   its nearest `error.tsx` boundary rather than swallow it.
 */
export async function getPublishedDepartmentBySlug(slug: string): Promise<Department | null> {
  const res = await fetchFromApi(`/departments/slug/${encodeURIComponent(slug)}`);

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new DepartmentLookupError(`Failed to load department "${slug}" (status ${res.status})`);
  }

  const department = (await res.json()) as Department;
  return department.status === "published" ? department : null;
}

// TODO(Capability-005+): once doctors exist, a department page will likely
// gain a "Doctors in this Department" section — add a dedicated function
// here rather than inventing that relationship inline in a page component.

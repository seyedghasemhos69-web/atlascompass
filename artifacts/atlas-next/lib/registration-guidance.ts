import { serverEnv } from "@/config/env";
import type { RegistrationGuidance } from "@workspace/api-client-react";

// Capability-010 (ATLAS-010): Registration Guidance Management.
//
// Server-side, read-only data access for Registration Guidance sections
// embedded in the Hospital page and the OPD Schedule page. This wraps the
// existing Registration Guidance CRUD API (artifacts/api-server) over HTTP
// rather than duplicating query/business logic against the database
// directly.
//
// Must only be imported from Server Components / server-side code. It
// calls the sibling API server via the shared proxy at
// INTERNAL_API_BASE_URL, which only resolves inside this container's
// server-side network, not from a browser.
//
// A Registration Guidance row attaches to exactly one owner: either a
// Hospital (the general/default case) or a specific OPD Schedule (an
// override) — see
// docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md. Resolution
// is whole-row precedence, not field-level merging: when rendering an OPD
// Schedule, its own Registration Guidance row (if any) is shown in full;
// otherwise its hospital's row is shown in full. See
// getRegistrationGuidanceForOpdScheduleWithFallback below.

async function fetchFromApi(path: string): Promise<Response> {
  return fetch(`${serverEnv.INTERNAL_API_BASE_URL}${path}`, {
    // Registration Guidance data can change at any time via the admin page
    // and no caching layer exists yet, so always read fresh from the API
    // server.
    cache: "no-store",
  });
}

/**
 * Looks up the Hospital-level Registration Guidance row for a hospital.
 * Never throws — on any failure (network error, 5xx, unexpected shape, or
 * a genuine 404 because the hospital has none) it returns `null` so the
 * Hospital page can simply hide the Registration section instead of
 * crashing.
 */
export async function getRegistrationGuidanceForHospital(
  hospitalId: number,
): Promise<RegistrationGuidance | null> {
  try {
    const res = await fetchFromApi(`/registration-guidance/hospital/${hospitalId}`);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      console.error(
        `[lib/registration-guidance] getRegistrationGuidanceForHospital(${hospitalId}) failed with status ${res.status}`,
      );
      return null;
    }
    const guidance = (await res.json()) as RegistrationGuidance;
    return guidance.status === "published" ? guidance : null;
  } catch (err) {
    console.error(
      `[lib/registration-guidance] getRegistrationGuidanceForHospital(${hospitalId}) request failed`,
      err,
    );
    return null;
  }
}

/**
 * Looks up the override Registration Guidance row for a specific OPD
 * schedule only (no hospital fallback). Never throws — degrades to `null`.
 */
export async function getRegistrationGuidanceForOpdSchedule(
  opdScheduleId: number,
): Promise<RegistrationGuidance | null> {
  try {
    const res = await fetchFromApi(`/registration-guidance/opd-schedule/${opdScheduleId}`);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      console.error(
        `[lib/registration-guidance] getRegistrationGuidanceForOpdSchedule(${opdScheduleId}) failed with status ${res.status}`,
      );
      return null;
    }
    const guidance = (await res.json()) as RegistrationGuidance;
    return guidance.status === "published" ? guidance : null;
  } catch (err) {
    console.error(
      `[lib/registration-guidance] getRegistrationGuidanceForOpdSchedule(${opdScheduleId}) request failed`,
      err,
    );
    return null;
  }
}

/**
 * Resolves the Registration Guidance to show on an OPD Schedule page:
 * the schedule's own override row if one exists and is published,
 * otherwise its hospital's general row if one exists and is published.
 * This is whole-row precedence (Section 1 of the ATLAS-010 design doc) —
 * never a field-by-field merge of the two rows. Never throws — degrades to
 * `null` so the page can hide the section entirely.
 */
export async function getRegistrationGuidanceForOpdScheduleWithFallback(
  opdScheduleId: number,
  hospitalId: number,
): Promise<RegistrationGuidance | null> {
  const own = await getRegistrationGuidanceForOpdSchedule(opdScheduleId);
  if (own) return own;
  return getRegistrationGuidanceForHospital(hospitalId);
}

/**
 * Lists every published Registration Guidance row, for the Search page's
 * simple substring matching (see app/search/page.tsx). No standalone
 * public Registration Guidance page exists — matches deep-link to the
 * owning Hospital or OPD Schedule page instead. Never throws — degrades
 * to `[]`.
 */
export async function listPublishedRegistrationGuidance(): Promise<RegistrationGuidance[]> {
  try {
    const res = await fetchFromApi("/registration-guidance");
    if (!res.ok) {
      console.error(
        `[lib/registration-guidance] listPublishedRegistrationGuidance failed with status ${res.status}`,
      );
      return [];
    }
    const guidance = (await res.json()) as RegistrationGuidance[];
    return guidance.filter((entry) => entry.status === "published");
  } catch (err) {
    console.error(
      "[lib/registration-guidance] listPublishedRegistrationGuidance request failed",
      err,
    );
    return [];
  }
}

// Out of scope for Capability-010: live token numbers/queue position,
// appointment booking, payment, notifications, insurance verification,
// and patient login/auth.

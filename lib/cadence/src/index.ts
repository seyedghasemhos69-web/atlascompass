// Cadence Engine — shared between api-server and atlas-next.
//
// Single source of truth for review cadences. Both the backend editorial
// queue (api-server) and the frontend Hospital Review Page (atlas-next)
// import from here so cadence changes never silently diverge.
//
// Cadence values from docs/ATLAS-011-EDITORIAL-WORKFLOW-DOMAIN-DESIGN.md,
// Part 2 (Entity-specific review cadences).
//
// No dependencies — pure TypeScript, safe to import in any environment.

export const CADENCE_DAYS = {
  opd_schedule: 60,
  registration_guidance: 60,
  doctor_affiliation: 90,
  doctor: 180,
  guide: 180,
  facility: 180,
  hospital: 180,
  department: 365,
  medical_knowledge: 365,
} as const;

export type EntityType = keyof typeof CADENCE_DAYS;

export type UrgencyLevel = "never-verified" | "overdue" | "due-soon" | "current";

// Within 14 days of the cadence expiry, an entity is "due soon".
export const DUE_SOON_BUFFER_DAYS = 14;

// Rank: lower number = more urgent. Used for sorting and comparison.
export const URGENCY_RANK: Record<UrgencyLevel, number> = {
  "never-verified": 0,
  overdue: 1,
  "due-soon": 2,
  current: 3,
};

// Accepts Date objects (backend) or ISO strings (frontend JSON responses).
export function computeUrgency(
  entityType: EntityType,
  verified: boolean,
  lastVerifiedAt: Date | string | null,
): UrgencyLevel {
  if (!verified || lastVerifiedAt === null || lastVerifiedAt === undefined) {
    return "never-verified";
  }
  const date = lastVerifiedAt instanceof Date ? lastVerifiedAt : new Date(lastVerifiedAt);
  const cadenceDays = CADENCE_DAYS[entityType];
  const daysSinceVerified = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceVerified >= cadenceDays) return "overdue";
  if (daysSinceVerified >= cadenceDays - DUE_SOON_BUFFER_DAYS) return "due-soon";
  return "current";
}

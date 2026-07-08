// Cadence Engine — single source of truth for review cadences.
//
// Constants and core logic live in @workspace/cadence (shared with the
// atlas-next frontend). This module re-exports everything from there and
// adds worstUrgency, a backend-only aggregation helper used by
// editorial.repository.ts to collapse a list of entity urgencies into
// the worst single level for a hospital.

import {
  CADENCE_DAYS,
  DUE_SOON_BUFFER_DAYS,
  URGENCY_RANK,
  computeUrgency,
  type EntityType,
  type UrgencyLevel,
} from "@workspace/cadence";

export {
  CADENCE_DAYS,
  DUE_SOON_BUFFER_DAYS,
  URGENCY_RANK,
  computeUrgency,
  type EntityType,
  type UrgencyLevel,
};

// Returns the most urgent level from a list. Returns "current" for an
// empty list (a hospital with no tracked entities is considered current).
export function worstUrgency(urgencies: UrgencyLevel[]): UrgencyLevel {
  if (urgencies.length === 0) return "current";
  return urgencies.reduce<UrgencyLevel>(
    (worst, u) => (URGENCY_RANK[u] < URGENCY_RANK[worst] ? u : worst),
    "current",
  );
}

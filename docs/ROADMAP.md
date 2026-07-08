# Roadmap

This document describes the current state of the platform and the general direction for future capabilities. It reflects decisions that have been made, not promises about what will be built.

**This is not a feature backlog.** Items listed here are not scheduled and should not be implemented until explicitly requested as a numbered capability (ATLAS-XXX).

---

## Implemented Capabilities

| Capability | Entity                     | Status                                                                                                                                                                             |
| ---------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ATLAS-001  | Hospital                   | Complete — CRUD API, public profile page, admin page, homepage/search                                                                                                              |
| ATLAS-003  | Guide                      | Complete — CRUD API, public page, admin page, hospital association, search                                                                                                         |
| ATLAS-004  | Department                 | Complete — CRUD API, public page, admin page, hospital association, search                                                                                                         |
| ATLAS-005  | Facility                   | Complete — CRUD API, public page, admin page, hospital association, search                                                                                                         |
| ATLAS-006  | Medical Knowledge          | Complete — CRUD API, public page, admin page, dept+guide associations, search                                                                                                      |
| ATLAS-007  | Platform Foundation Sprint | Complete — shared SEO/date/section/header/admin components, architecture docs                                                                                                      |
| ATLAS-008  | Doctor                     | Complete — CRUD API, public page, admin page, doctor-affiliation join (hospital + optional department), search                                                                     |
| ATLAS-009  | OPD Schedule               | Complete — CRUD API, public page, admin page, child schedule-slot table, search                                                                                                    |
| ATLAS-010  | Registration Guidance      | Complete — CRUD API, admin page, section on Hospital page and OPD Schedule page (XOR ownership, whole-row fallback), search — no standalone page or homepage integration by design |

There is no ATLAS-002 in this repository's history; capability numbers
are assigned as work is requested and are not guaranteed to be
contiguous.

---

## Platform Foundation (as of ATLAS-007)

The following shared infrastructure now exists and should be used by all future capability pages:

- `lib/format-date.ts` — `formatDate()` for `lastVerifiedAt` display
- `lib/seo.ts` — `buildEntityMetadata`, `notFoundMetadata`, `errorFallbackMetadata`
- `components/entity-header.tsx` — standard entity page header
- `components/entity-section.tsx` — standard section block
- `components/admin/admin-seo-fields.tsx` — SEO form fields
- `components/admin/admin-status-select.tsx` — status selector

See `docs/CAPABILITY_TEMPLATE.md` for the full step-by-step pattern new capabilities should follow.

---

## Known Areas for Future Work

The following are recognized as likely future needs but have not been designed or scoped:

**Authentication and Authorization**
Every admin page currently has a TODO comment noting that it should be gated behind an admin check once auth exists. No auth system has been chosen or scaffolded. Do not implement until requested.

**Search Ranking**
The current search is case-insensitive substring matching with no ranking. Full-text search, relevance scoring, or AI-assisted search are not implemented.

**Caching**
All server-side fetches in `lib/*.ts` use `cache: "no-store"`. No caching layer has been designed. CDN caching, ISR (incremental static regeneration), or application-level caching may be worth revisiting once traffic patterns are understood.

**Production Admin UI**
All admin pages are intentionally minimal — no styling, no pagination, no auth. A production-grade admin console is out of scope until product requirements exist.

**Hospital SEO Fields**
The Hospital entity predates the `seoTitle` / `seoDescription` pattern introduced in ATLAS-003. Adding SEO fields to the Hospital schema is a small migration that may be worth doing as a future housekeeping item.

---

## What Should NOT Be Built Without a Capability Request

- New database entities
- New API endpoints
- Authentication or authorization
- AI features
- Insurance, billing, or payment flows
- Any feature that reaches beyond what the current spec explicitly asks for

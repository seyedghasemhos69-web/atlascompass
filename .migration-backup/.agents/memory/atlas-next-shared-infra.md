---
name: Atlas-next shared infrastructure
description: Shared components and lib helpers extracted in ATLAS-007 — required for all future capability pages in atlas-next.
---

The following shared pieces were extracted from per-capability duplication in ATLAS-007. Future capabilities must use them rather than re-implementing locally.

## Server-side lib helpers

- `lib/format-date.ts` — `formatDate(value: string | null | undefined): string` — used for every `lastVerifiedAt` display. Returns "Not yet verified" for absent values. Identical function previously lived in 5 public pages.

- `lib/seo.ts` — three exports:
  - `buildEntityMetadata({ name, seoTitle?, summary?, seoDescription? })` — returns `Metadata` with title, description, openGraph
  - `notFoundMetadata(entityLabel)` — returns `{ title: "${entityLabel} Not Found | Atlas" }`
  - `errorFallbackMetadata(entityLabel)` — returns `{ title: "${entityLabel} | Atlas" }` for the outer catch in generateMetadata
  - Hospital page is the exception — it has a bespoke description template and does NOT use buildEntityMetadata.

## Shared UI components

- `components/entity-header.tsx` — `<EntityHeader badge? name summary lastVerifiedAt? />` — renders the h1 + summary + clock + date header block. Used by departments, facilities, guides (with badge), medical-knowledge (with badge). Not used by Hospital (uses its own HospitalHeader).

- `components/entity-section.tsx` — `<EntitySection id title srOnlyTitle? children />` — wraps content in `<section aria-labelledby>` + `<h2>`. Use for every content section on a public page.

## Admin shared components

- `components/admin/admin-seo-fields.tsx` — `<AdminSeoFields seoTitle seoDescription onSeoTitleChange onSeoDescriptionChange />` — the SEO Title + SEO Description input pair. Used by Guides, Departments, Facilities, Medical Knowledge admin pages.

- `components/admin/admin-status-select.tsx` — `<AdminStatusSelect value onChange />` — draft/published select. Used by same 4 admin pages. Hospital admin has no status field and does NOT use this.

**Why:** these were word-for-word identical across 4-5 capability files. Centralizing them ensures future capabilities get consistent UI without copy-paste.

**How to apply:** any new public entity page should import EntityHeader, EntitySection from components, and buildEntityMetadata/notFoundMetadata/errorFallbackMetadata/formatDate from lib. Any new admin page with status + SEO fields should import AdminStatusSelect and AdminSeoFields from components/admin.

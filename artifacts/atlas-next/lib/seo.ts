import type { Metadata } from "next";

/**
 * Shared SEO metadata builder for public entity pages.
 *
 * Encodes the conventions that apply to every capability entity page
 * that carries `seoTitle` / `seoDescription` fields (Guides, Departments,
 * Facilities, Medical Knowledge). The Hospital page has a bespoke
 * description template and does not use this helper.
 *
 * Title resolution:  seoTitle  →  `${name} | Atlas`
 * Desc resolution:   seoDescription  →  summary
 *
 * Open Graph title and description are kept in sync with the page-level
 * values so social previews stay consistent without extra effort per
 * capability.
 *
 * Call inside the try block of generateMetadata — this function does not
 * catch errors, it only assembles the Metadata object.
 */
export type EntityMetadataInput = {
  /** Display name of the entity (used as title fallback). */
  name: string;
  /** Optional SEO title override stored on the entity. */
  seoTitle?: string | null;
  /** Short summary (used as description fallback). */
  summary?: string | null;
  /** Optional SEO description override stored on the entity. */
  seoDescription?: string | null;
};

export function buildEntityMetadata(input: EntityMetadataInput): Metadata {
  const title = input.seoTitle || `${input.name} | Atlas`;
  const description = input.seoDescription || input.summary || undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

/**
 * Returned by generateMetadata when the entity slug resolves to nothing
 * (404 / unpublished). The entity label should be the human-readable
 * singular noun, e.g. "Department", "Facility", "Medical Knowledge Entry".
 */
export function notFoundMetadata(entityLabel: string): Metadata {
  return { title: `${entityLabel} Not Found | Atlas` };
}

/**
 * Returned by generateMetadata's outer catch — prevents the page from
 * crashing when the data-fetch fails during metadata generation. The real
 * error will surface through the page body's own error boundary instead.
 */
export function errorFallbackMetadata(entityLabel: string): Metadata {
  return { title: `${entityLabel} | Atlas` };
}

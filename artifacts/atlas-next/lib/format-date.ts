/**
 * Formats a nullable ISO date string for display on public entity pages.
 *
 * Returns "Not yet verified" when the value is absent so callers never need
 * their own null-guard. The locale and format options are intentionally
 * fixed across all capability pages for visual consistency.
 *
 * Used by: hospitals, guides, departments, facilities, medical-knowledge
 * public pages (and any future capability page that shows a lastVerifiedAt
 * date).
 */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "Not yet verified";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

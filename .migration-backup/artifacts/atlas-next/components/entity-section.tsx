import type { ReactNode } from "react";

/**
 * Standard labelled section block for public entity detail pages.
 *
 * Wraps content in a <section> with an aria-labelledby + matching h2 so
 * each content block is accessible and navigable. The caller controls the
 * children — prose paragraphs, overview cards, SearchResultSections, etc.
 *
 * The id must be unique within the page; the convention used across
 * capabilities is `<entity>-<field>-heading`, e.g.
 * "department-overview-heading" or "facility-patient-information-heading".
 *
 * Used by: departments, facilities, guides, medical-knowledge, and any
 * future capability page that follows the same section pattern.
 */
type EntitySectionProps = {
  /** Used as both the section's aria-labelledby value and the h2's id. */
  id: string;
  /** Visible heading text (or hidden when srOnlyTitle is true). */
  title: string;
  children: ReactNode;
  /**
   * When true the heading is visually hidden (sr-only) but still present
   * for screen readers. Use for sections that are self-describing through
   * their content — e.g. a guide's body-text block.
   */
  srOnlyTitle?: boolean;
};

export function EntitySection({
  id,
  title,
  children,
  srOnlyTitle = false,
}: EntitySectionProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={srOnlyTitle ? "sr-only" : "text-xl font-semibold"}>
        {title}
      </h2>
      {children}
    </section>
  );
}

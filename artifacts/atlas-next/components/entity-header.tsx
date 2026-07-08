import type { ReactNode } from "react";
import { ClockIcon } from "@/components/icons";
import { formatDate } from "@/lib/format-date";

/**
 * Standard header block for public entity detail pages.
 *
 * Renders an optional badge (category tag, knowledge-type pill, etc.),
 * the entity name as an h1, a one-line summary, and the "Last verified"
 * date row. The parent page wraps this in a <Container> and controls
 * vertical spacing — this component only owns its internal flex column.
 *
 * Used by: departments, facilities, medical-knowledge, guides, and any
 * future capability page that follows the same header pattern.
 * Not used by: hospitals (which has its own HospitalHeader with richer
 * content).
 */
type EntityHeaderProps = {
  /** Optional badge node — e.g. a category pill or knowledge-type tag. */
  badge?: ReactNode;
  /** Primary display name of the entity. */
  name: string;
  /** One-line summary shown below the name. */
  summary: string;
  /** ISO date string from lastVerifiedAt; absent or null renders "Not yet verified". */
  lastVerifiedAt?: string | null;
};

export function EntityHeader({ badge, name, summary, lastVerifiedAt }: EntityHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {badge}
      <h1 className="text-3xl font-semibold">{name}</h1>
      <p className="max-w-2xl text-muted-foreground">{summary}</p>
      <span className="flex items-center gap-1 text-sm text-muted-foreground">
        <ClockIcon className="size-4" />
        Last verified: {formatDate(lastVerifiedAt)}
      </span>
    </div>
  );
}

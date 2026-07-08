import Link from "next/link";
import type { ReactNode } from "react";

// Generic placeholder card for a single search result, shared across every
// resource type (hospitals, OPD info, departments, doctors, guides). Kept
// deliberately generic — title/subtitle/meta/actions — so future resource
// types can reuse it without a redesign.
export function SearchResultCard({
  icon,
  title,
  subtitle,
  meta,
  actions,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  meta?: string[];
  actions?: { label: string; href: string }[];
}) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            {icon}
          </span>
        ) : null}
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-card-foreground">{title}</h3>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
      </div>

      {meta && meta.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {meta.map((item) => (
            <li
              key={item}
              className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : null}

      {actions && actions.length > 0 ? (
        <div className="mt-1 flex flex-wrap gap-3 border-t border-border pt-3">
          {actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {action.label}
            </Link>
          ))}
        </div>
      ) : null}
    </article>
  );
}

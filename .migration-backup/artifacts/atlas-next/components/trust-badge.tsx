import type { ReactNode } from "react";

export function TrustBadge({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5">
      <span className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        {icon}
      </span>
      <span className="font-semibold text-card-foreground">{title}</span>
      <span className="text-sm text-muted-foreground">{description}</span>
    </div>
  );
}

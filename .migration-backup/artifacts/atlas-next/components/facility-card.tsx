import type { ReactNode } from "react";

// Small icon + label card for the Facilities grid — lighter-weight than
// SearchResultCard since facilities don't need a subtitle/actions, just
// an at-a-glance icon and name.
export function FacilityCard({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        {icon}
      </span>
      <span className="text-sm font-medium text-card-foreground">{label}</span>
    </div>
  );
}

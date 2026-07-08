import { CheckCircleIcon } from "./icons";

// Reusable row-style card for checklist items (e.g. documents to carry).
// Left-aligned icon + label — distinct from FacilityCard's centered grid
// layout so lists read as a checklist rather than a grid of categories.
export function ChecklistCard({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
      <CheckCircleIcon className="size-5 shrink-0 text-primary" />
      <span className="text-sm font-medium text-card-foreground">{label}</span>
    </div>
  );
}

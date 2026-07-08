import { ShieldCheckIcon } from "./icons";

// Small reusable badge — used on hospital profiles to flag that content
// has gone through Atlas's verification process. Purely presentational;
// no verification pipeline exists yet, this just marks the intended UI
// slot for one.
export function VerifiedBadge({ label = "Verified Information" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
      <ShieldCheckIcon className="size-3.5" />
      {label}
    </span>
  );
}

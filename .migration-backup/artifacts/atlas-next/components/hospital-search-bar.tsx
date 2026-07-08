import { SearchIcon } from "./icons";

// Non-functional, hospital-scoped search box. Deliberately not a <form> —
// there is no action to submit to, so pressing Enter or clicking the
// button does nothing. Visually communicates the intended feature without
// implying it works yet.
//
// TODO(search-module): once hospital-specific search exists (departments,
// doctors, OPD info scoped to this hospital), wire this up similarly to
// the homepage SearchBar (components/search-bar.tsx) — likely its own
// route like /hospitals/[slug]/search?q=.
export function HospitalSearchBar() {
  return (
    <div
      role="search"
      aria-label="Search inside this hospital"
      className="flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-card p-2"
    >
      <SearchIcon className="ml-2 size-5 shrink-0 text-muted-foreground" />
      <input
        type="text"
        aria-label="Search departments, doctors, OPD"
        placeholder="Search departments, doctors, OPD..."
        className="w-full bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground"
      />
      <button
        type="button"
        aria-disabled="true"
        className="shrink-0 cursor-default rounded-full bg-secondary px-5 py-2 text-sm font-medium text-secondary-foreground"
      >
        Search
      </button>
    </div>
  );
}

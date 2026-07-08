import { getBasePath } from "@/lib/base-path";
import { SearchIcon } from "./icons";

// Reusable search form. Plain HTML form + GET method — no client JS needed:
// submitting navigates the browser to /search?q=<value>, which the /search
// route reads via searchParams. This intentionally does not call an API or
// perform any real search — FEATURE-002 is UI/architecture only.
//
// TODO(search-module): once a real search backend exists, this can either
// stay a plain GET form (progressive-enhancement friendly) or gain a client
// wrapper for instant suggestions — decide based on future product needs.
export function SearchBar({
  defaultValue = "",
  variant = "compact",
}: {
  defaultValue?: string;
  variant?: "hero" | "compact";
}) {
  const isHero = variant === "hero";

  return (
    <form
      role="search"
      aria-label="Search Atlas"
      action={`${getBasePath()}/search`}
      method="GET"
      className={`flex w-full items-center gap-2 rounded-full border border-border bg-card shadow-md ${
        isHero ? "max-w-3xl p-3" : "max-w-2xl p-2"
      }`}
    >
      <SearchIcon
        className={`shrink-0 text-muted-foreground ${isHero ? "ml-3 size-6" : "ml-2 size-5"}`}
      />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search hospitals, OPD, reports, departments, insurance..."
        aria-label="Search hospitals, OPD, reports, departments, insurance"
        className={`w-full bg-transparent px-1 outline-none placeholder:text-muted-foreground ${
          isHero ? "py-2.5 text-base" : "py-2 text-sm"
        }`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-full bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          isHero ? "px-6 py-3 text-sm" : "px-5 py-2 text-sm"
        }`}
      >
        Search
      </button>
    </form>
  );
}

// Placeholder-only content — not backed by real search data or an actual
// search index. Rendered as static chips (not links/buttons) so nothing
// here implies functionality that doesn't exist yet.
const popularSearches = [
  "AIIMS Delhi",
  "OPD Registration",
  "Blood Test Report",
  "Apollo Hospitals",
  "MRI Test",
  "Insurance Help",
] as const;

export function PopularSearches() {
  return (
    <section aria-labelledby="popular-searches-heading">
      <h2 id="popular-searches-heading" className="text-xl font-semibold">
        People are searching for
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {popularSearches.map((term) => (
          <li
            key={term}
            className="rounded-full border border-border bg-card px-4 py-1.5 text-sm text-card-foreground"
          >
            {term}
          </li>
        ))}
      </ul>
    </section>
  );
}

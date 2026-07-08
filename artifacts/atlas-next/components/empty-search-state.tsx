// Shown on /search when there is no query yet. Encourages the user toward
// the range of things Atlas search will eventually cover — not just
// hospitals. Static content only, same convention as PopularSearches:
// chips, not links/buttons, so nothing implies functionality that doesn't
// exist yet.
const suggestionTopics = [
  "Hospitals",
  "OPD",
  "Departments",
  "Medical Reports",
  "Insurance",
  "Doctors",
] as const;

export function EmptySearchState() {
  return (
    <section
      aria-labelledby="empty-search-heading"
      className="flex flex-col items-center gap-4 py-16 text-center"
    >
      <h1 id="empty-search-heading" className="text-2xl font-semibold">
        Search across all of Atlas
      </h1>
      <p className="max-w-md text-muted-foreground">
        Atlas searches hospitals, OPD information, departments, doctors, medical reports, and more —
        try searching for one of these:
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {suggestionTopics.map((topic) => (
          <li
            key={topic}
            className="rounded-full border border-border bg-card px-4 py-1.5 text-sm text-card-foreground"
          >
            {topic}
          </li>
        ))}
      </ul>
    </section>
  );
}

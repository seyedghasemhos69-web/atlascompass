import type { ReactNode } from "react";
import { SearchCategoryHeader } from "./search-category-header";

// Wraps a category header + a grid of SearchResultCards. One instance per
// resource type (Hospitals, OPD Information, Departments, Doctor Directory,
// Healthcare Guides) on the search results page.
export function SearchResultSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <SearchCategoryHeader id={id} title={title} description={description} />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

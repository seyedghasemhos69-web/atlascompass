// Shared heading for a category of search results (Hospitals, OPD
// Information, Departments, etc). Kept as its own component so every
// category renders a consistent, accessible heading structure as more
// resource types are added.
export function SearchCategoryHeader({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}

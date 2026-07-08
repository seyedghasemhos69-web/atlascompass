import Link from "next/link";

// Rendered when getPublishedDepartmentBySlug() returns null (no department
// with that slug, or the department exists but isn't published) and the
// page calls notFound(). Scoped to /departments/[slug] rather than the
// global 404.
export default function DepartmentNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Department not found</h1>
      <p className="max-w-md text-muted-foreground">
        We couldn&apos;t find a department matching this page. It may have been unpublished,
        removed, or the link may be incorrect.
      </p>
      <Link
        href="/"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Back to Home
      </Link>
    </main>
  );
}

import Link from "next/link";

// Rendered when getHospitalBySlug() returns null (no hospital with that
// slug) and the page calls notFound(). Scoped to /hospitals/[slug] and its
// nested routes (e.g. /hospitals/[slug]/opd) rather than the global 404.
export default function HospitalNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Hospital not found</h1>
      <p className="max-w-md text-muted-foreground">
        We couldn&apos;t find a hospital matching this page. It may have been removed or the link
        may be incorrect.
      </p>
      <Link
        href="/find-hospital"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Find a Hospital
      </Link>
    </main>
  );
}

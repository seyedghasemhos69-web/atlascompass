import Link from "next/link";

// Rendered when getPublishedOpdScheduleBySlug() returns null (no schedule
// with that slug, or the schedule exists but isn't published) and the page
// calls notFound(). Scoped to /opd-schedules/[slug] rather than the global
// 404.
export default function OpdScheduleNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">OPD schedule not found</h1>
      <p className="max-w-md text-muted-foreground">
        We couldn&apos;t find an OPD schedule matching this page. It may no longer be listed, or the link
        may be incorrect.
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

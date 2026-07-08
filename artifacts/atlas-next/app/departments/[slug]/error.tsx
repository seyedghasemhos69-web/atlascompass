"use client";

import { useEffect } from "react";
import Link from "next/link";

// Error boundary for the public department page. Catches unexpected
// failures from lib/departments.ts (network/DB errors, non-404 API
// failures) so users see a plain, friendly message instead of a stack
// trace. Missing/unpublished-department cases never reach this boundary —
// those use next/navigation's notFound() instead.
export default function DepartmentError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error("[departments/[slug]] render error", error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground">
        We couldn&apos;t load this department right now. Please try again in a moment.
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

import Link from "next/link";
import { HospitalIcon, MapPinIcon } from "./icons";
import type { Hospital } from "@workspace/api-client-react";

// Capability-002: real Featured Hospitals section for the homepage,
// replacing the earlier all-placeholder homepage. "Featured" currently
// just means "most recently added" (see lib/hospitals.ts) — there is no
// curation mechanism yet. Renders nothing if the database has no
// hospitals yet, rather than showing an empty section.
export function FeaturedHospitals({ hospitals }: { hospitals: Hospital[] }) {
  if (hospitals.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="featured-hospitals-heading">
      <h2 id="featured-hospitals-heading" className="text-xl font-semibold">
        Featured Hospitals
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hospitals.map((hospital) => (
          <Link
            key={hospital.id}
            href={`/hospitals/${hospital.slug}`}
            className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <HospitalIcon className="size-5" />
            </span>
            <span className="font-semibold text-card-foreground">{hospital.name}</span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPinIcon className="size-4" />
              {hospital.city}
            </span>
            <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
              {hospital.hospitalType}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

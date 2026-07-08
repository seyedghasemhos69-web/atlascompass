import Link from "next/link";
import { DepartmentCard } from "./department-card";
import type { Facility } from "@workspace/api-client-react";

// Capability-005: real "Popular Facilities" section for the homepage,
// sourced from published Facility data (see lib/facilities.ts). Renders
// nothing if there are no published facilities yet, so the homepage never
// looks broken/empty before any facilities exist. Reuses DepartmentCard's
// generic title/description layout rather than introducing a near-duplicate
// component.
export function PopularFacilities({ facilities }: { facilities: Facility[] }) {
  if (facilities.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="popular-facilities-heading">
      <h2 id="popular-facilities-heading" className="text-xl font-semibold">
        Popular Facilities
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {facilities.map((facility) => (
          <Link key={facility.id} href={`/facilities/${facility.slug}`} className="block">
            <DepartmentCard title={facility.name} description={facility.summary} />
          </Link>
        ))}
      </div>
    </section>
  );
}

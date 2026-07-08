import Link from "next/link";
import { DepartmentCard } from "./department-card";
import type { Department } from "@workspace/api-client-react";

// Capability-004: real "Popular Departments" section for the homepage,
// sourced from published Department data (see lib/departments.ts). Renders
// nothing if there are no published departments yet, so the homepage never
// looks broken/empty before any departments exist.
export function PopularDepartments({ departments }: { departments: Department[] }) {
  if (departments.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="popular-departments-heading">
      <h2 id="popular-departments-heading" className="text-xl font-semibold">
        Popular Departments
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {departments.map((department) => (
          <Link key={department.id} href={`/departments/${department.slug}`} className="block">
            <DepartmentCard title={department.name} description={department.summary} />
          </Link>
        ))}
      </div>
    </section>
  );
}

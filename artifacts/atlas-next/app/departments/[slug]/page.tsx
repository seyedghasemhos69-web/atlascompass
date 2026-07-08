import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { EntityHeader } from "@/components/entity-header";
import { EntitySection } from "@/components/entity-section";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { HospitalIcon, BookOpenIcon, UserIcon, ClockIcon } from "@/components/icons";
import { getPublishedDepartmentBySlug, listHospitalsForDepartment } from "@/lib/departments";
import { listPublishedDoctorsForDepartment } from "@/lib/doctors";
import { listPublishedOpdSchedulesForDepartment } from "@/lib/opd-schedules";
import { buildEntityMetadata, notFoundMetadata, errorFallbackMetadata } from "@/lib/seo";

// Capability-004: Public Department page. Server Component.
//
// Departments are reusable healthcare specialties — this page only ever
// reads a Department plus its associated hospitals, it never duplicates
// department content into hospital pages.
type DepartmentPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const department = await getPublishedDepartmentBySlug(slug);
    if (!department) return notFoundMetadata("Department");
    return buildEntityMetadata({
      name: department.name,
      seoTitle: department.seoTitle,
      summary: department.summary,
      seoDescription: department.seoDescription,
    });
  } catch {
    return errorFallbackMetadata("Department");
  }
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { slug } = await params;
  const department = await getPublishedDepartmentBySlug(slug);

  if (!department) {
    notFound();
  }

  const relatedHospitals = await listHospitalsForDepartment(department.id);
  const departmentDoctors = await listPublishedDoctorsForDepartment(department.id);
  const departmentOpdSchedules = await listPublishedOpdSchedulesForDepartment(department.id);

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container>
        <EntityHeader
          name={department.name}
          summary={department.summary}
          lastVerifiedAt={department.lastVerifiedAt}
        />
      </Container>

      <Container>
        <EntitySection id="department-overview-heading" title="Overview">
          <div className="mt-3 max-w-3xl whitespace-pre-wrap rounded-xl border border-border bg-card p-6 text-card-foreground">
            {department.overview}
          </div>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="department-treats-heading" title="What It Treats">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {department.whatItTreats}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="department-symptoms-heading" title="Common Symptoms">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {department.commonSymptoms}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="department-when-to-visit-heading" title="When to Visit">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {department.whenToVisit}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="department-procedures-heading" title="Common Procedures">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {department.commonProcedures}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <SearchResultSection
          id="department-related-hospitals-heading"
          title="Available At"
          description="Hospitals that offer this department."
        >
          {relatedHospitals.length > 0 ? (
            relatedHospitals.map((hospital) => (
              <SearchResultCard
                key={hospital.id}
                icon={<HospitalIcon className="size-5" />}
                title={hospital.name}
                subtitle={hospital.city}
                meta={[hospital.hospitalType]}
                actions={[{ label: "View Hospital", href: `/hospitals/${hospital.slug}` }]}
              />
            ))
          ) : (
            <p className="text-muted-foreground">
              This department isn&apos;t linked to a hospital yet.
            </p>
          )}
        </SearchResultSection>
      </Container>

      {departmentDoctors.length > 0 && (
        <Container>
          <SearchResultSection
            id="department-doctors-heading"
            title="Doctors"
            description="Doctors affiliated with this department."
          >
            {departmentDoctors.map((doctor) => (
              <SearchResultCard
                key={doctor.id}
                icon={<UserIcon className="size-5" />}
                title={doctor.name}
                subtitle={`${doctor.qualification} · ${doctor.affiliationDesignation}`}
                meta={[doctor.hospitalName]}
                actions={[{ label: "View Profile", href: `/doctors/${doctor.slug}` }]}
              />
            ))}
          </SearchResultSection>
        </Container>
      )}

      {departmentOpdSchedules.length > 0 && (
        <Container>
          <SearchResultSection
            id="department-opd-heading"
            title="OPD Information"
            description="Outpatient department timings and registration guidance for this department."
          >
            {departmentOpdSchedules.map((schedule) => (
              <SearchResultCard
                key={schedule.id}
                icon={<ClockIcon className="size-5" />}
                title={schedule.title}
                subtitle={
                  schedule.registrationRequired
                    ? "Registration required."
                    : "No registration required."
                }
                meta={[schedule.hospitalName]}
                actions={[{ label: "View Schedule", href: `/opd-schedules/${schedule.slug}` }]}
              />
            ))}
          </SearchResultSection>
        </Container>
      )}

      <Container>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <BookOpenIcon className="size-4" />
          Back to Home
        </Link>
      </Container>
    </main>
  );
}

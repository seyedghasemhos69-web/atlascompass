import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { EntityHeader } from "@/components/entity-header";
import { EntitySection } from "@/components/entity-section";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { HospitalIcon, BookOpenIcon, ClockIcon } from "@/components/icons";
import { getPublishedDoctorBySlug } from "@/lib/doctors";
import { listAffiliationsForDoctor } from "@/lib/doctor-affiliations";
import { listPublishedOpdSchedulesForDoctorAffiliation } from "@/lib/opd-schedules";
import { buildEntityMetadata, notFoundMetadata, errorFallbackMetadata } from "@/lib/seo";

// Capability-008: Public Doctor page. Server Component.
//
// A Doctor is a standalone entity — this page only ever reads a Doctor plus
// its hospital/department affiliations, it never duplicates doctor content
// into hospital or department pages.
type DoctorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: DoctorPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const doctor = await getPublishedDoctorBySlug(slug);
    if (!doctor) return notFoundMetadata("Doctor");
    return buildEntityMetadata({
      name: doctor.name,
      seoTitle: doctor.seoTitle,
      summary: doctor.shortBio,
      seoDescription: doctor.seoDescription,
    });
  } catch {
    return errorFallbackMetadata("Doctor");
  }
}

export default async function DoctorPage({ params }: DoctorPageProps) {
  const { slug } = await params;
  const doctor = await getPublishedDoctorBySlug(slug);

  if (!doctor) {
    notFound();
  }

  const affiliations = await listAffiliationsForDoctor(doctor.id);

  // OPD schedules are scoped to a specific DoctorAffiliation (this doctor
  // at a specific hospital/department), not to the Doctor entity directly
  // — fetch and flatten per-affiliation, then render as one combined list.
  const opdSchedulesByAffiliation = await Promise.all(
    affiliations.map((affiliation) =>
      listPublishedOpdSchedulesForDoctorAffiliation(affiliation.id),
    ),
  );
  const doctorOpdSchedules = opdSchedulesByAffiliation.flat();

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container>
        <EntityHeader
          name={doctor.name}
          summary={doctor.designation}
          lastVerifiedAt={doctor.lastVerifiedAt}
        />
      </Container>

      <Container>
        <EntitySection id="doctor-qualification-heading" title="Qualification">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {doctor.qualification}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="doctor-bio-heading" title="About">
          <div className="mt-3 max-w-3xl whitespace-pre-wrap rounded-xl border border-border bg-card p-6 text-card-foreground">
            {doctor.shortBio}
          </div>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="doctor-languages-heading" title="Languages Spoken">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {doctor.languages}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="doctor-experience-heading" title="Experience">
          <p className="mt-3 max-w-2xl text-muted-foreground">{doctor.experienceYears} years</p>
        </EntitySection>
      </Container>

      <Container>
        <SearchResultSection
          id="doctor-affiliations-heading"
          title="Practices At"
          description="Hospitals (and departments) this doctor is affiliated with."
        >
          {affiliations.length > 0 ? (
            affiliations.map((affiliation) => (
              <SearchResultCard
                key={affiliation.id}
                icon={<HospitalIcon className="size-5" />}
                title={affiliation.hospitalName}
                subtitle={affiliation.designation}
                meta={affiliation.departmentName ? [affiliation.departmentName] : undefined}
                actions={[
                  { label: "View Hospital", href: `/hospitals/${affiliation.hospitalSlug}` },
                ]}
              />
            ))
          ) : (
            <p className="text-muted-foreground">
              This doctor isn&apos;t linked to a hospital yet.
            </p>
          )}
        </SearchResultSection>
      </Container>

      {doctorOpdSchedules.length > 0 && (
        <Container>
          <SearchResultSection
            id="doctor-opd-heading"
            title="OPD Information"
            description="Outpatient consultation timings and registration guidance for this doctor."
          >
            {doctorOpdSchedules.map((schedule) => (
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

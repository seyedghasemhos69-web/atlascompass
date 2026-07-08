import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { EntityHeader } from "@/components/entity-header";
import { EntitySection } from "@/components/entity-section";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { HospitalIcon, BookOpenIcon } from "@/components/icons";
import { getPublishedFacilityBySlug, listHospitalsForFacility } from "@/lib/facilities";
import { buildEntityMetadata, notFoundMetadata, errorFallbackMetadata } from "@/lib/seo";

// Capability-005: Public Facility page. Server Component.
//
// Facilities are reusable hospital capabilities (Emergency, Blood Bank,
// Pharmacy, etc.) — this page only ever reads a Facility plus its
// associated hospitals, it never duplicates facility content into hospital
// pages.
type FacilityPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: FacilityPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const facility = await getPublishedFacilityBySlug(slug);
    if (!facility) return notFoundMetadata("Facility");
    return buildEntityMetadata({
      name: facility.name,
      seoTitle: facility.seoTitle,
      summary: facility.summary,
      seoDescription: facility.seoDescription,
    });
  } catch {
    return errorFallbackMetadata("Facility");
  }
}

export default async function FacilityPage({ params }: FacilityPageProps) {
  const { slug } = await params;
  const facility = await getPublishedFacilityBySlug(slug);

  if (!facility) {
    notFound();
  }

  const relatedHospitals = await listHospitalsForFacility(facility.id);

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container>
        <EntityHeader
          name={facility.name}
          summary={facility.summary}
          lastVerifiedAt={facility.lastVerifiedAt}
        />
      </Container>

      <Container>
        <EntitySection id="facility-overview-heading" title="Overview">
          <div className="mt-3 max-w-3xl whitespace-pre-wrap rounded-xl border border-border bg-card p-6 text-card-foreground">
            {facility.overview}
          </div>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="facility-patient-information-heading" title="Patient Information">
          <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
            {facility.patientInformation}
          </p>
        </EntitySection>
      </Container>

      <Container>
        <SearchResultSection
          id="facility-related-hospitals-heading"
          title="Available At"
          description="Hospitals that offer this facility."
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
              This facility isn&apos;t linked to a hospital yet.
            </p>
          )}
        </SearchResultSection>
      </Container>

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

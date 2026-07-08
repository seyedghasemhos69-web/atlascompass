import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { EntityHeader } from "@/components/entity-header";
import { EntitySection } from "@/components/entity-section";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { HospitalIcon, BookOpenIcon } from "@/components/icons";
import { getPublishedGuideBySlug, listHospitalsForGuide } from "@/lib/guides";
import { buildEntityMetadata, notFoundMetadata, errorFallbackMetadata } from "@/lib/seo";

// Capability-003, Phase 7: Public Guide page. Server Component.
//
// Guides are reusable healthcare knowledge objects — this page only ever
// reads a Guide plus its associated hospitals, it never duplicates guide
// content into hospital pages. "Related Guides" is an explicit placeholder
// per the spec (no relatedness concept exists yet).
type GuidePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const guide = await getPublishedGuideBySlug(slug);
    if (!guide) return notFoundMetadata("Guide");
    // Guide uses guide.title as the primary display name (not .name).
    // seoTitle is intentionally not overridden here — the title is always
    // derived from guide.title to preserve the established behavior.
    return buildEntityMetadata({
      name: guide.title,
      summary: guide.summary,
      seoDescription: guide.seoDescription,
    });
  } catch {
    return errorFallbackMetadata("Guide");
  }
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = await getPublishedGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const relatedHospitals = await listHospitalsForGuide(guide.id);

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container>
        <EntityHeader
          badge={
            <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {guide.category}
            </span>
          }
          name={guide.title}
          summary={guide.summary}
          lastVerifiedAt={guide.lastVerifiedAt}
        />
      </Container>

      <Container>
        <EntitySection id="guide-content-heading" title="Guide Content" srOnlyTitle>
          <div className="max-w-3xl whitespace-pre-wrap rounded-xl border border-border bg-card p-6 text-card-foreground">
            {guide.content}
          </div>
        </EntitySection>
      </Container>

      <Container>
        <SearchResultSection
          id="guide-related-hospitals-heading"
          title="Related Hospitals"
          description="Hospitals where this guide applies."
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
            <p className="text-muted-foreground">This guide isn&apos;t linked to a hospital yet.</p>
          )}
        </SearchResultSection>
      </Container>

      <Container>
        <EntitySection id="guide-related-guides-heading" title="Related Guides">
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Related guide recommendations aren&apos;t available yet — this section is a placeholder
            until a relatedness concept is designed.
          </p>
        </EntitySection>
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

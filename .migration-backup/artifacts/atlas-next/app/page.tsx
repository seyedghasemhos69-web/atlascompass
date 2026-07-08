import { Container } from "@/components/container";
import { HeroSearch } from "@/components/hero-search";
import { QuickActions } from "@/components/quick-actions";
import { PopularSearches } from "@/components/popular-searches";
import { FeaturedHospitals } from "@/components/featured-hospitals";
import { TrustSection } from "@/components/trust-section";
import { HealthcareGuides } from "@/components/healthcare-guides";
import { PopularDepartments } from "@/components/popular-departments";
import { PopularFacilities } from "@/components/popular-facilities";
import { ComingSoon } from "@/components/coming-soon";
import { Footer } from "@/components/footer";
import { listFeaturedHospitals } from "@/lib/hospitals";
import { listLatestPublishedGuides } from "@/lib/guides";
import { listLatestPublishedDepartments } from "@/lib/departments";
import { listLatestPublishedFacilities } from "@/lib/facilities";

// Server Component (default — no "use client" directive). FEATURE-001:
// Atlas Homepage Experience, extended in Capability-002 with a real
// "Featured Hospitals" section, in Capability-003 with a real "Healthcare
// Guides" section, in Capability-004 with a real "Popular Departments"
// section, and in Capability-005 with a real "Popular Facilities" section,
// all sourced from the database. Everything else on this page remains
// placeholder content — no auth, no other real business data.
export default async function Home() {
  const featuredHospitals = await listFeaturedHospitals(4);
  const latestGuides = await listLatestPublishedGuides(3);
  const latestDepartments = await listLatestPublishedDepartments(3);
  const latestFacilities = await listLatestPublishedFacilities(3);

  return (
    <>
      <main className="flex flex-col gap-16 pb-16 sm:gap-20">
        <Container>
          <HeroSearch />
        </Container>
        <Container>
          <QuickActions />
        </Container>
        <Container>
          <PopularSearches />
        </Container>
        <Container>
          <FeaturedHospitals hospitals={featuredHospitals} />
        </Container>
        <Container>
          <TrustSection />
        </Container>
        <Container>
          <HealthcareGuides guides={latestGuides} />
        </Container>
        <Container>
          <PopularDepartments departments={latestDepartments} />
        </Container>
        <Container>
          <PopularFacilities facilities={latestFacilities} />
        </Container>
        <Container>
          <ComingSoon />
        </Container>
      </main>
      <Footer />
    </>
  );
}

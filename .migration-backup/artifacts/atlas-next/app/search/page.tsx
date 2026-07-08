import type { Metadata } from "next";
import { Container } from "@/components/container";
import { SearchBar } from "@/components/search-bar";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { EmptySearchState } from "@/components/empty-search-state";
import { listHospitals } from "@/lib/hospitals";
import { listPublishedGuides } from "@/lib/guides";
import { listPublishedDepartments } from "@/lib/departments";
import { listPublishedFacilities } from "@/lib/facilities";
import { listPublishedMedicalKnowledge } from "@/lib/medical-knowledge";
import { listPublishedDoctors } from "@/lib/doctors";
import { listPublishedOpdSchedules } from "@/lib/opd-schedules";
import { listPublishedRegistrationGuidance } from "@/lib/registration-guidance";
import {
  HospitalIcon,
  ClipboardIcon,
  MapPinIcon,
  UserIcon,
  BookOpenIcon,
  FlaskIcon,
  FileTextIcon,
} from "@/components/icons";

// FEATURE-002: Universal Healthcare Search Experience. Server Component.
//
// Capability-002 replaced the Hospitals section with real database data
// (see lib/hospitals.ts). Capability-003 replaced the Guides section with
// real published Guide data (see lib/guides.ts), matched via simple
// case-insensitive substring matching on title/summary/category — no
// ranking/relevance scoring exists yet. Capability-004 replaced the
// Departments section with real published Department data (see
// lib/departments.ts), matched the same way on name/summary/whatItTreats.
// Capability-005 replaced the Facilities section with real published
// Facility data (see lib/facilities.ts), matched the same way on
// name/summary/category. Capability-006 added a Medical Knowledge section
// with real published Medical Knowledge data (see lib/medical-knowledge.ts),
// matched the same way on name/summary/knowledgeType — this is the ONLY
// integration point for Medical Knowledge (no Homepage or Hospital-page
// integration by design). Capability-008 replaced the Doctor Directory
// section with real published Doctor data (see lib/doctors.ts), matched
// the same way on name/qualification/languages. Doctors intentionally do
// NOT appear on the Homepage — search, hospital pages, department pages,
// and their own public page are the only integration points.
// Capability-009 replaced the OPD Information section with real published
// OPD Schedule data (see lib/opd-schedules.ts), matched the same way on
// hospital/department/doctor name, title, and notes. OPD Schedules
// intentionally do NOT appear on the Homepage — search, hospital pages,
// department pages, doctor pages, and their own public page are the only
// integration points. Capability-010 added a Registration Guidance
// section with real published Registration Guidance data (see
// lib/registration-guidance.ts), matched the same way on registration
// timing, documents required, and online portal URL. Registration
// Guidance has no standalone public page — results deep-link to whichever
// Hospital or OPD Schedule page owns the row (see the design doc referenced
// in registration-guidance.ts).
type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const query = q?.trim();
  return {
    title: query ? `Search results for "${query}" — Atlas` : "Search — Atlas",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const hasQuery = query.length > 0;

  const hospitals = hasQuery ? await listHospitals() : [];

  const guides = hasQuery ? await listPublishedGuides() : [];
  const normalizedQuery = query.toLowerCase();
  const matchedGuides = guides.filter(
    (guide) =>
      guide.title.toLowerCase().includes(normalizedQuery) ||
      guide.summary.toLowerCase().includes(normalizedQuery) ||
      guide.category.toLowerCase().includes(normalizedQuery),
  );

  const departments = hasQuery ? await listPublishedDepartments() : [];
  const matchedDepartments = departments.filter(
    (department) =>
      department.name.toLowerCase().includes(normalizedQuery) ||
      department.summary.toLowerCase().includes(normalizedQuery) ||
      department.whatItTreats.toLowerCase().includes(normalizedQuery),
  );

  const facilities = hasQuery ? await listPublishedFacilities() : [];
  const matchedFacilities = facilities.filter(
    (facility) =>
      facility.name.toLowerCase().includes(normalizedQuery) ||
      facility.summary.toLowerCase().includes(normalizedQuery) ||
      facility.category.toLowerCase().includes(normalizedQuery),
  );

  const medicalKnowledgeEntries = hasQuery ? await listPublishedMedicalKnowledge() : [];
  const matchedMedicalKnowledge = medicalKnowledgeEntries.filter(
    (entry) =>
      entry.name.toLowerCase().includes(normalizedQuery) ||
      entry.summary.toLowerCase().includes(normalizedQuery) ||
      entry.knowledgeType.toLowerCase().includes(normalizedQuery),
  );

  const doctors = hasQuery ? await listPublishedDoctors() : [];
  const matchedDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(normalizedQuery) ||
      doctor.qualification.toLowerCase().includes(normalizedQuery) ||
      doctor.languages.toLowerCase().includes(normalizedQuery),
  );

  const opdSchedules = hasQuery ? await listPublishedOpdSchedules() : [];
  const matchedOpdSchedules = opdSchedules.filter(
    (schedule) =>
      schedule.title.toLowerCase().includes(normalizedQuery) ||
      schedule.hospitalName.toLowerCase().includes(normalizedQuery) ||
      (schedule.departmentName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (schedule.doctorName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (schedule.notes?.toLowerCase().includes(normalizedQuery) ?? false),
  );

  const registrationGuidanceEntries = hasQuery ? await listPublishedRegistrationGuidance() : [];
  const matchedRegistrationGuidance = registrationGuidanceEntries.filter(
    (entry) =>
      entry.registrationTiming.toLowerCase().includes(normalizedQuery) ||
      (entry.documentsRequired?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (entry.onlinePortalUrl?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (entry.hospitalName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (entry.opdScheduleTitle?.toLowerCase().includes(normalizedQuery) ?? false),
  );

  return (
    <main className="flex min-h-screen flex-col gap-10 py-12">
      <Container className="flex flex-col items-center gap-6">
        <SearchBar variant="compact" defaultValue={query} />
        {hasQuery ? (
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-semibold">Search Results</h1>
            <p className="text-muted-foreground">
              Showing results for: <span className="font-medium text-foreground">“{query}”</span>
            </p>
          </div>
        ) : null}
      </Container>

      <Container className="flex flex-col gap-10">
        {hasQuery ? (
          <>
            {/*
              Atlas searches across many kinds of healthcare resources, not
              just hospitals — each section below is a clearly separated
              category. Hospitals is real data; the rest are placeholders
              (see the comment at the top of this file).
            */}
            {hospitals.length > 0 ? (
              <SearchResultSection
                id="search-hospitals-heading"
                title="Hospitals"
                description="Hospitals matching your search."
              >
                {hospitals.map((hospital) => (
                  <SearchResultCard
                    key={hospital.id}
                    icon={<HospitalIcon className="size-5" />}
                    title={hospital.name}
                    subtitle={hospital.city}
                    meta={[hospital.hospitalType]}
                    actions={[{ label: "View Hospital", href: `/hospitals/${hospital.slug}` }]}
                  />
                ))}
              </SearchResultSection>
            ) : (
              <EmptySearchState />
            )}

            {matchedOpdSchedules.length > 0 && (
              <SearchResultSection
                id="search-opd-heading"
                title="OPD Information"
                description="Outpatient department timings and registration guidance."
              >
                {matchedOpdSchedules.map((schedule) => (
                  <SearchResultCard
                    key={schedule.id}
                    icon={<ClipboardIcon className="size-5" />}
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
            )}

            {matchedRegistrationGuidance.length > 0 && (
              <SearchResultSection
                id="search-registration-guidance-heading"
                title="Registration Guidance"
                description="Registration information related to your search."
              >
                {matchedRegistrationGuidance.map((entry) => (
                  <SearchResultCard
                    key={entry.id}
                    icon={<FileTextIcon className="size-5" />}
                    title={entry.hospitalName ? entry.hospitalName : (entry.opdScheduleTitle ?? "")}
                    subtitle={entry.registrationTiming}
                    meta={
                      entry.opdScheduleTitle && entry.hospitalName
                        ? [entry.opdScheduleTitle]
                        : undefined
                    }
                    actions={[
                      entry.hospitalId
                        ? { label: "View Hospital", href: `/hospitals/${entry.hospitalSlug}` }
                        : {
                            label: "View Schedule",
                            href: `/opd-schedules/${entry.opdScheduleSlug}`,
                          },
                    ]}
                  />
                ))}
              </SearchResultSection>
            )}

            {matchedDepartments.length > 0 && (
              <SearchResultSection
                id="search-departments-heading"
                title="Departments"
                description="Hospital departments related to your search."
              >
                {matchedDepartments.map((department) => (
                  <SearchResultCard
                    key={department.id}
                    icon={<MapPinIcon className="size-5" />}
                    title={department.name}
                    subtitle={department.summary}
                    actions={[
                      { label: "View Department", href: `/departments/${department.slug}` },
                    ]}
                  />
                ))}
              </SearchResultSection>
            )}

            {matchedDoctors.length > 0 && (
              <SearchResultSection
                id="search-doctors-heading"
                title="Doctor Directory"
                description="Doctors matching your search."
              >
                {matchedDoctors.map((doctor) => (
                  <SearchResultCard
                    key={doctor.id}
                    icon={<UserIcon className="size-5" />}
                    title={doctor.name}
                    subtitle={doctor.qualification}
                    meta={[doctor.designation]}
                    actions={[{ label: "View Profile", href: `/doctors/${doctor.slug}` }]}
                  />
                ))}
              </SearchResultSection>
            )}

            {matchedGuides.length > 0 && (
              <SearchResultSection
                id="search-guides-heading"
                title="Healthcare Guides"
                description="Guides that may help with your search."
              >
                {matchedGuides.map((guide) => (
                  <SearchResultCard
                    key={guide.id}
                    icon={<BookOpenIcon className="size-5" />}
                    title={guide.title}
                    subtitle={guide.summary}
                    meta={[guide.category]}
                    actions={[{ label: "View Guide", href: `/guides/${guide.slug}` }]}
                  />
                ))}
              </SearchResultSection>
            )}

            {matchedFacilities.length > 0 && (
              <SearchResultSection
                id="search-facilities-heading"
                title="Facilities"
                description="Hospital facilities related to your search."
              >
                {matchedFacilities.map((facility) => (
                  <SearchResultCard
                    key={facility.id}
                    icon={<MapPinIcon className="size-5" />}
                    title={facility.name}
                    subtitle={facility.summary}
                    meta={[facility.category]}
                    actions={[{ label: "View Facility", href: `/facilities/${facility.slug}` }]}
                  />
                ))}
              </SearchResultSection>
            )}

            {matchedMedicalKnowledge.length > 0 && (
              <SearchResultSection
                id="search-medical-knowledge-heading"
                title="Medical Knowledge"
                description="Tests, imaging, and procedures related to your search."
              >
                {matchedMedicalKnowledge.map((entry) => (
                  <SearchResultCard
                    key={entry.id}
                    icon={<FlaskIcon className="size-5" />}
                    title={entry.name}
                    subtitle={entry.summary}
                    meta={[entry.knowledgeType]}
                    actions={[{ label: "View Details", href: `/medical-knowledge/${entry.slug}` }]}
                  />
                ))}
              </SearchResultSection>
            )}
          </>
        ) : (
          <EmptySearchState />
        )}
      </Container>
    </main>
  );
}

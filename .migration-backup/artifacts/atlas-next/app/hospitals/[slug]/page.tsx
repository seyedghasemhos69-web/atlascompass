import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { HospitalHeader } from "@/components/hospital-header";
import { HospitalSearchBar } from "@/components/hospital-search-bar";
import { HospitalQuickActions } from "@/components/hospital-quick-actions";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { FacilityCard } from "@/components/facility-card";
import { FaqItem } from "@/components/faq-item";
import { GuideCard } from "@/components/guide-card";
import { getHospitalBySlug } from "@/lib/hospitals";
import { listPublishedGuidesForHospital } from "@/lib/guides";
import { listPublishedDepartmentsForHospital } from "@/lib/departments";
import { listPublishedFacilitiesForHospital } from "@/lib/facilities";
import { listPublishedDoctorsForHospital } from "@/lib/doctors";
import { listPublishedOpdSchedulesForHospital } from "@/lib/opd-schedules";
import { getRegistrationGuidanceForHospital } from "@/lib/registration-guidance";
import {
  ClipboardIcon,
  MapPinIcon,
  UserIcon,
  FileTextIcon,
  ClockIcon,
  CalendarIcon,
  AlertTriangleIcon,
  HospitalIcon,
  PillIcon,
  FlaskIcon,
  DropletIcon,
  ParkingIcon,
  CupIcon,
  AccessibilityIcon,
} from "@/components/icons";
import { formatDate } from "@/lib/format-date";

// FEATURE-003: Hospital Profile Experience. Server Component.
//
// Capability-002 connected the header (name/city/type/verified badge/last
// verified date) to real Hospital data via lib/hospitals.ts. Capability-003
// connected the "Healthcare Guides" section to real published Guide data
// for this hospital via lib/guides.ts (falls back to the placeholder cards
// below when the hospital has no published guides). Capability-004
// connected the "Departments" section to real published Department data
// for this hospital via lib/departments.ts (falls back to the placeholder
// cards below when the hospital has no linked departments). Capability-005
// connected the "Facilities" section to real published Facility data for
// this hospital via lib/facilities.ts (falls back to the placeholder icon
// grid below when the hospital has no linked facilities). Capability-009
// connected the "OPD Information" section to real published OPD Schedule
// data for this hospital via lib/opd-schedules.ts (hides the section
// entirely when the hospital has no published schedules). Capability-010
// added the "Registration Guidance" section, connected to real published
// Registration Guidance data via lib/registration-guidance.ts (hides the
// section entirely when the hospital has none) — this is the richer,
// authoritative registration record; it's separate from the boolean
// "registration required" flags already shown per-schedule in OPD
// Information above. Everything else below the header — FAQs, related
// hospitals — remains placeholder content by design; those entities don't
// exist yet (see the summary of future integration points).
type HospitalPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: HospitalPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const hospital = await getHospitalBySlug(slug);
    if (!hospital) {
      return { title: "Hospital Not Found — Atlas" };
    }
    return {
      title: `${hospital.name} | Atlas`,
      description: `Find hospital information, OPD details, and more for ${hospital.name} in ${hospital.city} on Atlas.`,
    };
  } catch {
    // Metadata generation must never throw — fall back to a generic title
    // and let the page body's own error handling surface the real error.
    return { title: "Hospital — Atlas" };
  }
}

// Placeholder departments, shown only when this hospital has no real
// linked departments yet (see lib/departments.ts:listPublishedDepartmentsForHospital).
const placeholderDepartments = [
  { title: "Cardiology", subtitle: "Heart and cardiovascular care." },
  { title: "Neurology", subtitle: "Brain, spine, and nervous system care." },
  { title: "Orthopedics", subtitle: "Bones, joints, and musculoskeletal care." },
  { title: "Pediatrics", subtitle: "Care for infants, children, and adolescents." },
] as const;

// Placeholder facilities, shown only when this hospital has no real linked
// facilities yet (see lib/facilities.ts:listPublishedFacilitiesForHospital).
const placeholderFacilities = [
  { label: "Pharmacy", icon: <PillIcon className="size-5" /> },
  { label: "Laboratory", icon: <FlaskIcon className="size-5" /> },
  { label: "Blood Bank", icon: <DropletIcon className="size-5" /> },
  { label: "Emergency", icon: <AlertTriangleIcon className="size-5" /> },
  { label: "Parking", icon: <ParkingIcon className="size-5" /> },
  { label: "Cafeteria", icon: <CupIcon className="size-5" /> },
  { label: "Accessibility", icon: <AccessibilityIcon className="size-5" /> },
] as const;

const beforeYouVisit = [
  {
    title: "Documents to Carry",
    subtitle: "What identification and paperwork to bring with you.",
  },
  {
    title: "Registration Process",
    subtitle: "What to expect when registering at this hospital.",
  },
  { title: "OPD Tips", subtitle: "Practical tips for a smoother outpatient visit." },
  {
    title: "First-Time Visitor Guide",
    subtitle: "An overview for anyone visiting this hospital for the first time.",
  },
] as const;

// Placeholder guides, shown only when this hospital has no real published
// guides yet (see lib/guides.ts:listPublishedGuidesForHospital).
const placeholderGuides = [
  {
    title: "How OPD Registration Works",
    description: "A walkthrough of what to expect when registering for an outpatient visit.",
  },
  {
    title: "Understanding Blood Test Reports",
    description: "Plain-language explanations of common blood test values.",
  },
  {
    title: "Preparing for Your Hospital Visit",
    description: "What to bring and how to prepare before you arrive.",
  },
] as const;

const faqs = [
  {
    question: "Do I need to book an appointment for OPD visits?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
  {
    question: "What documents should I bring?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
  {
    question: "Is emergency care available 24/7?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
] as const;

const relatedHospitals = [
  { title: "Apollo Hospitals Delhi", subtitle: "New Delhi", slug: "apollo-hospitals-delhi" },
  { title: "SMS Hospital Jaipur", subtitle: "Jaipur", slug: "sms-hospital-jaipur" },
] as const;

export default async function HospitalPage({ params }: HospitalPageProps) {
  const { slug } = await params;
  const hospital = await getHospitalBySlug(slug);

  if (!hospital) {
    notFound();
  }

  const hospitalGuides = await listPublishedGuidesForHospital(hospital.id);
  const hospitalDepartments = await listPublishedDepartmentsForHospital(hospital.id);
  const hospitalFacilities = await listPublishedFacilitiesForHospital(hospital.id);
  const hospitalDoctors = await listPublishedDoctorsForHospital(hospital.id);
  const hospitalOpdSchedules = await listPublishedOpdSchedulesForHospital(hospital.id);
  const registrationGuidance = await getRegistrationGuidanceForHospital(hospital.id);

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container className="flex flex-col gap-6">
        <HospitalHeader
          name={hospital.name}
          city={hospital.city}
          type={hospital.hospitalType}
          verified={hospital.verified}
          lastVerified={formatDate(hospital.lastVerifiedAt)}
        />
        <HospitalSearchBar />
      </Container>

      <Container>
        <HospitalQuickActions slug={slug} />
      </Container>

      <Container>
        <section aria-labelledby="hospital-overview-heading">
          <h2 id="hospital-overview-heading" className="text-xl font-semibold">
            Hospital Overview
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            This is a placeholder overview for this hospital. Once verified hospital data is
            available, this section will describe the hospital's services, specialties, and general
            information.
          </p>
        </section>
      </Container>

      <Container>
        <SearchResultSection
          id="hospital-status-heading"
          title="Hospital Status"
          description="Placeholder status indicators — not live data."
        >
          <SearchResultCard
            icon={<ClipboardIcon className="size-5" />}
            title="OPD Available"
            subtitle="Placeholder status."
          />
          <SearchResultCard
            icon={<AlertTriangleIcon className="size-5" />}
            title="Emergency 24×7"
            subtitle={
              hospital.emergencyAvailable ? "Available at this hospital." : "Not available."
            }
          />
          <SearchResultCard
            icon={<CalendarIcon className="size-5" />}
            title="Online Appointment"
            subtitle="Not yet available."
            meta={["Future"]}
          />
          <SearchResultCard
            icon={<ClockIcon className="size-5" />}
            title="Last Verified"
            subtitle={formatDate(hospital.lastVerifiedAt)}
          />
        </SearchResultSection>
      </Container>

      {hospitalOpdSchedules.length > 0 && (
        <Container>
          <SearchResultSection
            id="hospital-opd-heading"
            title="OPD Information"
            description="Outpatient department timings and registration guidance."
          >
            {hospitalOpdSchedules.map((schedule) => (
              <SearchResultCard
                key={schedule.id}
                icon={<ClockIcon className="size-5" />}
                title={schedule.title}
                subtitle={
                  schedule.registrationRequired
                    ? "Registration required."
                    : "No registration required."
                }
                meta={schedule.departmentName ? [schedule.departmentName] : undefined}
                actions={[{ label: "View Schedule", href: `/opd-schedules/${schedule.slug}` }]}
              />
            ))}
          </SearchResultSection>
        </Container>
      )}

      {registrationGuidance && (
        <Container>
          <SearchResultSection
            id="hospital-registration-guidance-heading"
            title="Registration Guidance"
            description="How to register for outpatient visits at this hospital."
          >
            <SearchResultCard
              icon={<ClockIcon className="size-5" />}
              title="Registration Timing"
              subtitle={registrationGuidance.registrationTiming}
            />
            {registrationGuidance.counterLocation && (
              <SearchResultCard
                icon={<MapPinIcon className="size-5" />}
                title="Counter Location"
                subtitle={registrationGuidance.counterLocation}
              />
            )}
            <SearchResultCard
              icon={<ClipboardIcon className="size-5" />}
              title="Walk-in Registration"
              subtitle={
                registrationGuidance.walkInAllowed
                  ? "Walk-in registration is allowed."
                  : "Walk-in registration is not allowed."
              }
            />
            <SearchResultCard
              icon={<CalendarIcon className="size-5" />}
              title="Online Registration"
              subtitle={
                registrationGuidance.onlineRegistrationAvailable
                  ? "Online registration is available."
                  : "Online registration is not available."
              }
              actions={
                registrationGuidance.onlineRegistrationAvailable &&
                registrationGuidance.onlinePortalUrl
                  ? [{ label: "Register Online", href: registrationGuidance.onlinePortalUrl }]
                  : undefined
              }
            />
            {registrationGuidance.documentsRequired && (
              <SearchResultCard
                icon={<FileTextIcon className="size-5" />}
                title="Documents Required"
                subtitle={registrationGuidance.documentsRequired}
              />
            )}
            {registrationGuidance.firstVisitInstructions && (
              <SearchResultCard
                icon={<FileTextIcon className="size-5" />}
                title="First-Time Visitors"
                subtitle={registrationGuidance.firstVisitInstructions}
              />
            )}
            {registrationGuidance.followUpVisitInstructions && (
              <SearchResultCard
                icon={<FileTextIcon className="size-5" />}
                title="Follow-up Visits"
                subtitle={registrationGuidance.followUpVisitInstructions}
              />
            )}
            {registrationGuidance.patientTips && (
              <SearchResultCard
                icon={<FileTextIcon className="size-5" />}
                title="Patient Tips"
                subtitle={registrationGuidance.patientTips}
              />
            )}
          </SearchResultSection>
        </Container>
      )}

      <Container>
        <SearchResultSection
          id="hospital-departments-heading"
          title="Departments"
          description="Departments available at this hospital."
        >
          {hospitalDepartments.length > 0
            ? hospitalDepartments.map((department) => (
                <SearchResultCard
                  key={department.id}
                  icon={<MapPinIcon className="size-5" />}
                  title={department.name}
                  subtitle={department.summary}
                  actions={[{ label: "View Department", href: `/departments/${department.slug}` }]}
                />
              ))
            : placeholderDepartments.map((department) => (
                <SearchResultCard
                  key={department.title}
                  icon={<MapPinIcon className="size-5" />}
                  title={department.title}
                  subtitle={department.subtitle}
                />
              ))}
        </SearchResultSection>
      </Container>

      <Container>
        <SearchResultSection
          id="hospital-doctors-heading"
          title="Doctor Directory"
          description="Doctors affiliated with this hospital."
        >
          {hospitalDoctors.length > 0 ? (
            hospitalDoctors.map((doctor) => (
              <SearchResultCard
                key={doctor.id}
                icon={<UserIcon className="size-5" />}
                title={doctor.name}
                subtitle={`${doctor.qualification} · ${doctor.affiliationDesignation}`}
                meta={doctor.departmentName ? [doctor.departmentName] : undefined}
                actions={[{ label: "View Profile", href: `/doctors/${doctor.slug}` }]}
              />
            ))
          ) : (
            <p className="text-muted-foreground">No doctors are listed for this hospital yet.</p>
          )}
        </SearchResultSection>
      </Container>

      <Container>
        <section aria-labelledby="hospital-facilities-heading">
          <h2 id="hospital-facilities-heading" className="text-xl font-semibold">
            Facilities
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {hospitalFacilities.length > 0
              ? hospitalFacilities.map((facility) => (
                  <Link key={facility.id} href={`/facilities/${facility.slug}`} className="block">
                    <FacilityCard
                      icon={<HospitalIcon className="size-5" />}
                      label={facility.name}
                    />
                  </Link>
                ))
              : placeholderFacilities.map((facility) => (
                  <FacilityCard key={facility.label} icon={facility.icon} label={facility.label} />
                ))}
          </div>
        </section>
      </Container>

      <Container>
        <SearchResultSection
          id="hospital-before-visit-heading"
          title="Before You Visit"
          description="What to know before you arrive."
        >
          {beforeYouVisit.map((item) => (
            <SearchResultCard
              key={item.title}
              icon={<FileTextIcon className="size-5" />}
              title={item.title}
              subtitle={item.subtitle}
            />
          ))}
        </SearchResultSection>
      </Container>

      <Container>
        <section aria-labelledby="hospital-guides-heading">
          <h2 id="hospital-guides-heading" className="text-xl font-semibold">
            Healthcare Guides
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {hospitalGuides.length > 0
              ? hospitalGuides.map((guide) => (
                  <Link key={guide.id} href={`/guides/${guide.slug}`} className="block">
                    <GuideCard title={guide.title} description={guide.summary} />
                  </Link>
                ))
              : placeholderGuides.map((guide) => <GuideCard key={guide.title} {...guide} />)}
          </div>
        </section>
      </Container>

      <Container>
        <section
          id="hospital-emergency-heading"
          aria-labelledby="hospital-emergency-heading"
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-center gap-2">
            <AlertTriangleIcon className="size-5 text-destructive" />
            <h2 id="hospital-emergency-heading" className="text-xl font-semibold">
              Emergency
            </h2>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            In a medical emergency, go to the nearest emergency department immediately or call your
            local emergency number. Hospital-specific emergency contact details will appear here
            once sourced from verified data.
          </p>
        </section>
      </Container>

      <Container>
        <section aria-labelledby="hospital-faq-heading">
          <h2 id="hospital-faq-heading" className="text-xl font-semibold">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {faqs.map((faq) => (
              <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <SearchResultSection
          id="hospital-related-heading"
          title="Related Hospitals"
          description="Other hospitals you might want to look at."
        >
          {relatedHospitals.map((related) => (
            <SearchResultCard
              key={related.title}
              icon={<HospitalIcon className="size-5" />}
              title={related.title}
              subtitle={related.subtitle}
              actions={[{ label: "View Hospital", href: `/hospitals/${related.slug}` }]}
            />
          ))}
        </SearchResultSection>
      </Container>
    </main>
  );
}

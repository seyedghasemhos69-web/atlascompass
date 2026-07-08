import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/breadcrumb";
import { HospitalSubpageHeader } from "@/components/hospital-subpage-header";
import { StatusCard } from "@/components/status-card";
import { SearchResultSection } from "@/components/search-result-section";
import { SearchResultCard } from "@/components/search-result-card";
import { OpdScheduleCard } from "@/components/opd-schedule-card";
import { ChecklistCard } from "@/components/checklist-card";
import { GuideCard } from "@/components/guide-card";
import { FaqItem } from "@/components/faq-item";
import { getHospitalBySlug } from "@/lib/hospitals";
import { ClipboardIcon, ClockIcon, CalendarIcon, SparklesIcon } from "@/components/icons";

// FEATURE-004: Hospital OPD Experience. Server Component.
//
// Capability-002 connected the header (hospital name + location, via
// breadcrumb and HospitalSubpageHeader) to real Hospital data using the
// same lib/hospitals.ts lookup as the hospital profile page. Everything
// else on this page — OPD status, schedules, documents, guides, FAQs —
// remains placeholder content; no real OPD data source exists yet.
type HospitalOpdPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: HospitalOpdPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const hospital = await getHospitalBySlug(slug);
    if (!hospital) {
      return { title: "Hospital Not Found — Atlas" };
    }
    return { title: `OPD Information — ${hospital.name} | Atlas` };
  } catch {
    return { title: "OPD Information — Atlas" };
  }
}

const generalOpdInfo = [
  { title: "General OPD Timings", subtitle: "Placeholder — not yet sourced from this hospital." },
  { title: "Registration Timings", subtitle: "Placeholder — not yet sourced from this hospital." },
  { title: "Appointment Methods", subtitle: "Placeholder — not yet sourced from this hospital." },
] as const;

const departments = ["Cardiology", "Orthopedics", "Neurology", "Pediatrics"] as const;

const documentsToCarry = [
  "Government ID",
  "Previous Prescriptions",
  "Medical Reports",
  "Referral Letter (if applicable)",
] as const;

const firstTimePatientGuide = [
  {
    title: "Registration",
    description: "What to expect when registering as a first-time OPD patient.",
  },
  {
    title: "Where to Go",
    description: "Finding the right department and waiting area once you arrive.",
  },
  {
    title: "Waiting Process",
    description: "What the queue and waiting process typically looks like.",
  },
  {
    title: "Consultation Tips",
    description: "How to make the most of your time with the doctor.",
  },
] as const;

const faqs = [
  {
    question: "Do I need to book an appointment for OPD visits?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
  {
    question: "What are the OPD registration timings?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
  {
    question: "Can I walk in without a referral?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
  {
    question: "What documents do I need to bring?",
    answer:
      "This will be answered with hospital-specific information once verified data is available.",
  },
] as const;

const relatedGuides = [
  {
    title: "How OPD Registration Works",
    description: "A walkthrough of what to expect when registering for an outpatient visit.",
  },
  {
    title: "Preparing for Your Hospital Visit",
    description: "What to bring and how to prepare before you arrive.",
  },
  {
    title: "Understanding Blood Test Reports",
    description: "Plain-language explanations of common blood test values.",
  },
] as const;

export default async function HospitalOpdPage({ params }: HospitalOpdPageProps) {
  const { slug } = await params;
  const hospital = await getHospitalBySlug(slug);

  if (!hospital) {
    notFound();
  }

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Hospitals", href: "/find-hospital" },
            { label: hospital.name, href: `/hospitals/${slug}` },
            { label: "OPD Information" },
          ]}
        />
        <HospitalSubpageHeader
          hospitalName={hospital.name}
          location={hospital.city}
          pageTitle="OPD Information"
          lastUpdated="Placeholder — not yet connected to live OPD data"
        />
      </Container>

      <Container>
        <section aria-labelledby="opd-status-heading">
          <h2 id="opd-status-heading" className="text-xl font-semibold">
            Today&apos;s OPD Status
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatusCard
              icon={<ClipboardIcon className="size-5" />}
              title="OPD Open"
              subtitle="Placeholder status."
              tone="positive"
            />
            <StatusCard
              icon={<CalendarIcon className="size-5" />}
              title="Registration Open"
              subtitle="Placeholder status."
              tone="positive"
            />
            <StatusCard
              icon={<CalendarIcon className="size-5" />}
              title="Online Appointment"
              subtitle="Not yet available."
              tone="comingSoon"
              badge="Coming Soon"
            />
            <StatusCard
              icon={<ClockIcon className="size-5" />}
              title="Last Updated"
              subtitle="Placeholder — not yet connected to live data."
              tone="neutral"
            />
          </div>
        </section>
      </Container>

      <Container>
        <SearchResultSection
          id="opd-general-info-heading"
          title="General OPD Information"
          description="Timings and how outpatient registration works."
        >
          {generalOpdInfo.map((item) => (
            <SearchResultCard
              key={item.title}
              icon={<ClockIcon className="size-5" />}
              title={item.title}
              subtitle={item.subtitle}
            />
          ))}
        </SearchResultSection>
      </Container>

      <Container>
        <section aria-labelledby="opd-department-schedule-heading">
          <h2 id="opd-department-schedule-heading" className="text-xl font-semibold">
            Department-wise OPD Schedule
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            OPD days, timings, and appointment methods per department.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((department) => (
              <OpdScheduleCard key={department} department={department} />
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <section aria-labelledby="opd-documents-heading">
          <h2 id="opd-documents-heading" className="text-xl font-semibold">
            Documents to Carry
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {documentsToCarry.map((document) => (
              <ChecklistCard key={document} label={document} />
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <section aria-labelledby="opd-first-time-heading">
          <h2 id="opd-first-time-heading" className="text-xl font-semibold">
            First-Time Patient Guide
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {firstTimePatientGuide.map((item) => (
              <GuideCard key={item.title} {...item} />
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <section aria-labelledby="opd-faq-heading">
          <h2 id="opd-faq-heading" className="text-xl font-semibold">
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
        <section aria-labelledby="opd-related-guides-heading">
          <h2 id="opd-related-guides-heading" className="text-xl font-semibold">
            Related Healthcare Guides
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedGuides.map((guide) => (
              <GuideCard key={guide.title} {...guide} />
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <section
          aria-labelledby="opd-atlas-ai-heading"
          className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-secondary/20 p-6"
        >
          <div className="flex items-center gap-2">
            <SparklesIcon className="size-5 text-primary" />
            <h2 id="opd-atlas-ai-heading" className="text-xl font-semibold">
              Atlas AI (Coming Soon)
            </h2>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Need help preparing for your OPD visit? Atlas AI will soon provide personalized
            guidance.
          </p>
        </section>
      </Container>
    </main>
  );
}

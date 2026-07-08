import Link from "next/link";
import { GuideCard } from "./guide-card";
import type { Guide } from "@workspace/api-client-react";

// Capability-003: real "Healthcare Guides" section for the homepage,
// sourced from published Guide data (see lib/guides.ts). Falls back to the
// original placeholder cards when there are no published guides yet, so
// the homepage never looks broken/empty before any guides exist.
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

export function HealthcareGuides({ guides }: { guides: Guide[] }) {
  return (
    <section aria-labelledby="healthcare-guides-heading">
      <h2 id="healthcare-guides-heading" className="text-xl font-semibold">
        Popular Healthcare Guides
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {guides.length > 0
          ? guides.map((guide) => (
              <Link key={guide.id} href={`/guides/${guide.slug}`} className="block">
                <GuideCard title={guide.title} description={guide.summary} />
              </Link>
            ))
          : placeholderGuides.map((guide) => <GuideCard key={guide.title} {...guide} />)}
      </div>
    </section>
  );
}

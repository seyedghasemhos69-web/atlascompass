import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/container";
import { EntityHeader } from "@/components/entity-header";
import { EntitySection } from "@/components/entity-section";
import { HospitalIcon, ClockIcon, BookOpenIcon } from "@/components/icons";
import { getPublishedOpdScheduleBySlug } from "@/lib/opd-schedules";
import { getRegistrationGuidanceForOpdScheduleWithFallback } from "@/lib/registration-guidance";
import { buildEntityMetadata, notFoundMetadata, errorFallbackMetadata } from "@/lib/seo";

// Capability-009 (ATLAS-009): Public OPD Schedule page. Server Component.
//
// An OPD Schedule always belongs to a Hospital, with an optional
// Department and/or Doctor Affiliation refining it further — this page
// renders whichever context fields are present rather than assuming all
// three.
//
// Capability-010 (ATLAS-010) added the "Registration Guidance" section
// below, resolved via whole-row precedence: this schedule's own
// Registration Guidance override if it has one, otherwise its hospital's
// general Registration Guidance row. That's a separate, richer record from
// the "Registration" section already above it, which just shows this
// schedule's own registrationRequired/onlineRegistrationAvailable flags —
// both sections are kept, not merged (see
// docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md).
//
// Out of scope: appointment booking, patient queue/token numbers, calendar
// recurrence, holiday overrides, doctor leave, weekly rotation,
// notifications.

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type OpdSchedulePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: OpdSchedulePageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const schedule = await getPublishedOpdScheduleBySlug(slug);
    if (!schedule) return notFoundMetadata("OPD Schedule");
    return buildEntityMetadata({
      name: schedule.title,
      seoTitle: schedule.seoTitle,
      summary: schedule.notes,
      seoDescription: schedule.seoDescription,
    });
  } catch {
    return errorFallbackMetadata("OPD Schedule");
  }
}

export default async function OpdSchedulePage({ params }: OpdSchedulePageProps) {
  const { slug } = await params;
  const schedule = await getPublishedOpdScheduleBySlug(slug);

  if (!schedule) {
    notFound();
  }

  const contextParts: string[] = [schedule.hospitalName];
  if (schedule.departmentName) contextParts.push(schedule.departmentName);
  if (schedule.doctorName) contextParts.push(schedule.doctorName);

  const sortedSlots = [...schedule.slots].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    return a.startTime.localeCompare(b.startTime);
  });

  const registrationGuidance = await getRegistrationGuidanceForOpdScheduleWithFallback(
    schedule.id,
    schedule.hospitalId,
  );

  return (
    <main className="flex min-h-screen flex-col gap-10 py-10">
      <Container>
        <EntityHeader
          name={schedule.title}
          summary={contextParts.join(" · ")}
          lastVerifiedAt={schedule.lastVerifiedAt}
        />
      </Container>

      <Container>
        <EntitySection id="opd-context-heading" title="Where">
          <div className="mt-3 flex max-w-2xl flex-col gap-2 text-muted-foreground">
            <p className="flex items-center gap-2">
              <HospitalIcon className="size-4 shrink-0" />
              <Link
                href={`/hospitals/${schedule.hospitalSlug}`}
                className="text-primary hover:underline"
              >
                {schedule.hospitalName}
              </Link>
            </p>
            {schedule.departmentName && schedule.departmentSlug && (
              <p>
                Department:{" "}
                <Link
                  href={`/departments/${schedule.departmentSlug}`}
                  className="text-primary hover:underline"
                >
                  {schedule.departmentName}
                </Link>
              </p>
            )}
            {schedule.doctorName && schedule.doctorSlug && (
              <p>
                Doctor:{" "}
                <Link
                  href={`/doctors/${schedule.doctorSlug}`}
                  className="text-primary hover:underline"
                >
                  {schedule.doctorName}
                </Link>
              </p>
            )}
          </div>
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="opd-slots-heading" title="Timings">
          {sortedSlots.length > 0 ? (
            <ul className="mt-3 flex max-w-2xl flex-col gap-2">
              {sortedSlots.map((slot) => (
                <li
                  key={slot.id}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card p-3 text-card-foreground"
                >
                  <ClockIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="font-medium">{DAY_NAMES[slot.dayOfWeek]}</span>
                  <span className="text-muted-foreground">
                    {slot.startTime} – {slot.endTime}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted-foreground">No timings have been published yet.</p>
          )}
        </EntitySection>
      </Container>

      <Container>
        <EntitySection id="opd-registration-heading" title="Registration">
          <div className="mt-3 max-w-2xl text-muted-foreground">
            <p>
              {schedule.registrationRequired
                ? "Registration is required."
                : "No registration required."}
            </p>
            <p>
              {schedule.onlineRegistrationAvailable
                ? "Online registration is available."
                : "Online registration is not available."}
            </p>
          </div>
        </EntitySection>
      </Container>

      {schedule.notes && (
        <Container>
          <EntitySection id="opd-notes-heading" title="Notes">
            <p className="mt-3 max-w-2xl whitespace-pre-wrap text-muted-foreground">
              {schedule.notes}
            </p>
          </EntitySection>
        </Container>
      )}

      {registrationGuidance && (
        <Container>
          <EntitySection id="opd-registration-guidance-heading" title="Registration Guidance">
            <div className="mt-3 flex max-w-2xl flex-col gap-3 text-muted-foreground">
              <p>
                <span className="font-medium text-card-foreground">Registration Timing: </span>
                {registrationGuidance.registrationTiming}
              </p>
              {registrationGuidance.counterLocation && (
                <p>
                  <span className="font-medium text-card-foreground">Counter Location: </span>
                  {registrationGuidance.counterLocation}
                </p>
              )}
              <p>
                {registrationGuidance.walkInAllowed
                  ? "Walk-in registration is allowed."
                  : "Walk-in registration is not allowed."}
              </p>
              <p>
                {registrationGuidance.onlineRegistrationAvailable
                  ? "Online registration is available."
                  : "Online registration is not available."}
                {registrationGuidance.onlineRegistrationAvailable &&
                  registrationGuidance.onlinePortalUrl && (
                    <>
                      {" "}
                      <Link
                        href={registrationGuidance.onlinePortalUrl}
                        className="text-primary hover:underline"
                      >
                        Register online
                      </Link>
                    </>
                  )}
              </p>
              {registrationGuidance.documentsRequired && (
                <p>
                  <span className="font-medium text-card-foreground">Documents Required: </span>
                  {registrationGuidance.documentsRequired}
                </p>
              )}
              {registrationGuidance.firstVisitInstructions && (
                <p>
                  <span className="font-medium text-card-foreground">First-Time Visitors: </span>
                  {registrationGuidance.firstVisitInstructions}
                </p>
              )}
              {registrationGuidance.followUpVisitInstructions && (
                <p>
                  <span className="font-medium text-card-foreground">Follow-up Visits: </span>
                  {registrationGuidance.followUpVisitInstructions}
                </p>
              )}
              {registrationGuidance.patientTips && (
                <p>
                  <span className="font-medium text-card-foreground">Patient Tips: </span>
                  {registrationGuidance.patientTips}
                </p>
              )}
            </div>
          </EntitySection>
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

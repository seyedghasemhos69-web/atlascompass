import { ActionCard } from "./action-card";
import {
  ClipboardIcon,
  MapPinIcon,
  UserIcon,
  FileTextIcon,
  FlaskIcon,
  AlertTriangleIcon,
  NavigationIcon,
} from "./icons";

// Quick actions for a hospital profile. Links to in-page sections (anchors)
// where a real destination exists, to a dedicated nested route for OPD
// Information, or to the matching homepage stub page for anything without
// a destination yet — no fake destinations.
function buildHospitalQuickActions(slug: string) {
  return [
    {
      href: `/hospitals/${slug}/opd`,
      title: "OPD Information",
      description: "Timings and how outpatient registration works.",
      icon: <ClipboardIcon className="size-5" />,
    },
    {
      href: "#hospital-departments-heading",
      title: "Departments",
      description: "Browse departments available at this hospital.",
      icon: <MapPinIcon className="size-5" />,
    },
    {
      href: "#hospital-doctors-heading",
      title: "Doctor Directory",
      description: "Doctor profiles for this hospital.",
      icon: <UserIcon className="size-5" />,
    },
    {
      href: "#hospital-before-visit-heading",
      title: "Registration Guide",
      description: "What to expect when registering for a visit.",
      icon: <FileTextIcon className="size-5" />,
    },
    {
      href: "/understand-medical-reports",
      title: "Lab Reports",
      description: "Plain-language explanations of common test reports.",
      icon: <FlaskIcon className="size-5" />,
    },
    {
      href: "#hospital-emergency-heading",
      title: "Emergency",
      description: "What to do in a medical emergency.",
      icon: <AlertTriangleIcon className="size-5" />,
    },
    {
      href: "#hospital-header",
      title: "Directions",
      description: "Find your way to this hospital.",
      icon: <NavigationIcon className="size-5" />,
    },
  ] as const;
}

export function HospitalQuickActions({ slug }: { slug: string }) {
  const hospitalQuickActions = buildHospitalQuickActions(slug);

  return (
    <section aria-labelledby="hospital-quick-actions-heading">
      <h2 id="hospital-quick-actions-heading" className="text-xl font-semibold">
        Quick Actions
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hospitalQuickActions.map((action) => (
          <ActionCard key={action.title} {...action} />
        ))}
      </div>
    </section>
  );
}

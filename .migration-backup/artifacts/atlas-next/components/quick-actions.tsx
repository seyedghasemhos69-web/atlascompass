import { ActionCard } from "./action-card";
import {
  HospitalIcon,
  ClipboardIcon,
  FileTextIcon,
  MapPinIcon,
  AlertTriangleIcon,
  CreditCardIcon,
} from "./icons";

// Placeholder quick-action links. Each destination is a stub page (see
// app/find-hospital, app/opd-information, app/understand-medical-reports,
// app/find-department, app/emergency-guidance, app/insurance-billing)
// rendered via the shared PlaceholderPage component — no real content or
// business logic lives behind them yet.
const quickActions = [
  {
    href: "/find-hospital",
    title: "Find a Hospital",
    description: "Search and compare hospitals near you.",
    icon: <HospitalIcon className="size-5" />,
  },
  {
    href: "/opd-information",
    title: "OPD & Appointments",
    description: "Learn how outpatient visits and registration work.",
    icon: <ClipboardIcon className="size-5" />,
  },
  {
    href: "/understand-medical-reports",
    title: "Understand Medical Reports",
    description: "Plain-language explanations of common test reports.",
    icon: <FileTextIcon className="size-5" />,
  },
  {
    href: "/find-department",
    title: "Find the Right Department",
    description: "Figure out which hospital department to visit.",
    icon: <MapPinIcon className="size-5" />,
  },
  {
    href: "/emergency-guidance",
    title: "Emergency Guidance",
    description: "What to do and who to contact in an emergency.",
    icon: <AlertTriangleIcon className="size-5" />,
  },
  {
    href: "/insurance-billing",
    title: "Insurance & Billing",
    description: "Understand coverage, claims, and hospital billing.",
    icon: <CreditCardIcon className="size-5" />,
  },
] as const;

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" className="text-xl font-semibold">
        What do you need help with today?
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickActions.map((action) => (
          <ActionCard key={action.href} {...action} />
        ))}
      </div>
    </section>
  );
}

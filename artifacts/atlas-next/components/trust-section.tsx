import { TrustBadge } from "./trust-badge";
import { ShieldCheckIcon, HeartHandshakeIcon, LockIcon, LightbulbIcon } from "./icons";

const trustPrinciples = [
  {
    title: "Verified Information",
    description: "Every guide and resource is reviewed for accuracy before it reaches you.",
    icon: <ShieldCheckIcon className="size-5" />,
  },
  {
    title: "Patient First",
    description: "Every decision starts with what's best for the patient.",
    icon: <HeartHandshakeIcon className="size-5" />,
  },
  {
    title: "Privacy by Design",
    description: "Your health information stays private and secure by default.",
    icon: <LockIcon className="size-5" />,
  },
  {
    title: "Easy to Understand",
    description: "Clear, plain-language guidance — no medical jargon.",
    icon: <LightbulbIcon className="size-5" />,
  },
] as const;

export function TrustSection() {
  return (
    <section aria-labelledby="trust-heading">
      <h2 id="trust-heading" className="text-xl font-semibold">
        Why patients trust Atlas
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trustPrinciples.map((principle) => (
          <TrustBadge key={principle.title} {...principle} />
        ))}
      </div>
    </section>
  );
}

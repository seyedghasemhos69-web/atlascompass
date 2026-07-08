import { VerifiedBadge } from "./verified-badge";

// Header for a hospital profile (/hospitals/[slug]). Populated with real
// Hospital data (Capability-002) — name/city/type/verified/lastVerifiedAt
// come from the database via lib/hospitals.ts. Everything below the header
// on the profile page remains placeholder content.
export function HospitalHeader({
  name,
  city,
  type,
  verified,
  lastVerified,
}: {
  name: string;
  city: string;
  type: string;
  verified: boolean;
  lastVerified: string;
}) {
  return (
    <header id="hospital-header" className="flex flex-col gap-3">
      {verified ? <VerifiedBadge label="Verified Information" /> : null}
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{name}</h1>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>{city}</span>
        <span aria-hidden="true">·</span>
        <span>{type}</span>
        <span aria-hidden="true">·</span>
        <span>Last verified: {lastVerified}</span>
      </div>
    </header>
  );
}

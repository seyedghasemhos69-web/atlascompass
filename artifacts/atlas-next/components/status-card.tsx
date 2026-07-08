import type { ReactNode } from "react";

type StatusTone = "positive" | "comingSoon" | "neutral";

const toneStyles: Record<StatusTone, string> = {
  positive: "border-l-4 border-l-primary",
  comingSoon: "border-l-4 border-l-muted-foreground/40 bg-muted/30",
  neutral: "border-l-4 border-l-border",
};

// Visually distinct status indicator card. Used for "at a glance" status
// rows (e.g. today's OPD status) where a plain SearchResultCard would blend
// in too much — an accent border communicates tone without relying on
// color alone as the only signal.
export function StatusCard({
  icon,
  title,
  subtitle,
  tone = "neutral",
  badge,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  tone?: StatusTone;
  badge?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-border bg-card p-5 ${toneStyles[tone]}`}
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-card-foreground">{title}</h3>
          {badge ? (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
              {badge}
            </span>
          ) : null}
        </div>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
    </div>
  );
}

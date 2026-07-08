import { SparklesIcon } from "./icons";

// Static teaser only — no chat UI, no AI integration, no functionality.
// Introduces the upcoming Atlas AI Assistant ahead of its actual build.
export function ComingSoon() {
  return (
    <section
      aria-labelledby="coming-soon-heading"
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center"
    >
      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
        <SparklesIcon className="size-3.5" />
        Coming soon
      </span>
      <h2 id="coming-soon-heading" className="text-xl font-semibold">
        Atlas AI Assistant
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">
        A guided assistant to help you find hospitals, understand reports, and answer healthcare
        questions — coming in a future update.
      </p>
    </section>
  );
}

// Placeholder department OPD schedule card. Field values are intentionally
// left as "Not yet available" — no per-department schedule is invented.
// Once verified data exists, populate `days`/`timing`/`method` per department.
export function OpdScheduleCard({ department }: { department: string }) {
  const fields = [
    { label: "OPD Days", value: "Not yet available" },
    { label: "OPD Timing", value: "Not yet available" },
    { label: "Appointment Method", value: "Not yet available" },
  ];

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <h3 className="font-semibold text-card-foreground">{department}</h3>
      <dl className="flex flex-col gap-2">
        {fields.map((field) => (
          <div key={field.label} className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-muted-foreground">{field.label}</dt>
            <dd className="font-medium text-card-foreground">{field.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

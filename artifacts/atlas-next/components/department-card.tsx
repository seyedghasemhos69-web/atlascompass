export function DepartmentCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
      <span className="font-semibold text-card-foreground">{title}</span>
      <span className="text-sm text-muted-foreground">{description}</span>
    </div>
  );
}

import Link from "next/link";
import { Container } from "./container";

// Shared shell for the stub destination pages linked from the homepage's
// quick actions. Intentionally has no real content, data fetching, or
// business logic — it exists so the quick-action links resolve to a real
// route instead of a 404 while the actual pages are designed.
export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <main className="flex min-h-screen flex-col">
      <Container className="flex flex-1 flex-col items-start justify-center gap-4 py-24">
        <Link href="/" className="text-sm text-primary hover:underline">
          ← Back to home
        </Link>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="max-w-md text-muted-foreground">{description}</p>
        <p className="text-sm text-muted-foreground">
          This page is a placeholder. Real content will be built once product requirements exist for
          this section.
        </p>
      </Container>
    </main>
  );
}

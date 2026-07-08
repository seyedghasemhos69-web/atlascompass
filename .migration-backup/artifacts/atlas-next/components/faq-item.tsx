// Accessible, no-JS disclosure widget for FAQ previews — native
// <details>/<summary> gives keyboard support and toggling for free without
// a client component or event handlers.
export function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group rounded-xl border border-border bg-card p-4 open:pb-4">
      <summary className="cursor-pointer list-none font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {question}
      </summary>
      <p className="mt-2 text-sm text-muted-foreground">{answer}</p>
    </details>
  );
}

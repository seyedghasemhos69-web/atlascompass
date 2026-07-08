import { SearchBar } from "./search-bar";

export function HeroSearch() {
  return (
    <section className="flex flex-col items-center gap-6 py-16 text-center sm:py-24">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Healthcare Guidance Made Simple
      </h1>
      <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
        Atlas helps you find the right hospital, understand your medical reports, prepare for
        appointments, and navigate healthcare with confidence.
      </p>
      {/*
        FEATURE-002: submitting this form now navigates to /search?q=<query>
        (plain GET form, no client JS, no API call) — see components/search-bar.tsx
        and app/search/page.tsx. Still no real search logic behind it.

        Sized and styled to be the primary visual focus of the hero per
        product review — larger max-width, padding, and shadow than other
        interactive elements on the page.
      */}
      <SearchBar variant="hero" />
    </section>
  );
}

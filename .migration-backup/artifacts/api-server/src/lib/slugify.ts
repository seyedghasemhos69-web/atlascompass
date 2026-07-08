/**
 * Turns a name into a URL-safe slug base, e.g.
 * "AIIMS Delhi (Main Campus)" -> "aiims-delhi-main-campus".
 */
export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generates a slug from `name` and appends a numeric suffix until
 * `exists` reports the candidate is free. `exists` should check uniqueness
 * against persisted records (e.g. HospitalRepository.findBySlug,
 * GuideRepository.findBySlug). `fallback` is used when `name` slugifies to
 * an empty string (e.g. all-punctuation input).
 */
export async function generateUniqueSlug(
  name: string,
  exists: (candidate: string) => Promise<boolean>,
  fallback = "hospital",
): Promise<string> {
  const base = slugify(name) || fallback;
  let candidate = base;
  let suffix = 1;

  while (await exists(candidate)) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  return candidate;
}

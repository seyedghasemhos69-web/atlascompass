import { z } from "zod";

// Client-exposed environment variables. Next.js only inlines vars prefixed
// with NEXT_PUBLIC_ into the browser bundle — anything else stays server-only
// automatically, unlike Vite where you must remember a different prefix.
// Add new public vars to the schema below AND to .env.example together.
const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().default("/api"),
});

export const env = clientEnvSchema.parse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
});

// Server-only environment variables (never exposed to the browser bundle).
// Keep validated separately from the client schema above so a server
// secret/internal URL can never accidentally end up in a NEXT_PUBLIC_
// export.
//
// INTERNAL_API_BASE_URL: base URL this Next.js server uses to call the
// sibling API server directly from Server Components (generateMetadata,
// page data fetching, etc). Browser-side code must keep using the relative
// NEXT_PUBLIC_API_BASE_URL/"/api" path instead — this one only resolves
// inside the container's own server-side network via the shared proxy.
const serverEnvSchema = z.object({
  INTERNAL_API_BASE_URL: z.string().default("http://localhost:80/api"),
});

export const serverEnv = serverEnvSchema.parse({
  INTERNAL_API_BASE_URL: process.env.INTERNAL_API_BASE_URL,
});

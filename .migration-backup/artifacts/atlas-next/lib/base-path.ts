// BASE_PATH is injected by the Replit proxy/artifact system (see
// next.config.ts and .replit-artifact/artifact.toml). next/link and the
// App Router already rewrite internal navigation to include it
// automatically, but plain HTML elements (<form action>, <a href>) do not
// get that treatment — anything using a raw form action needs to prepend
// this manually. Server-only: reads process.env directly, no NEXT_PUBLIC_
// exposure needed since this only ever renders on the server.
export function getBasePath(): string {
  return (process.env.BASE_PATH ?? "").replace(/\/$/, "");
}

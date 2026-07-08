import type { NextConfig } from "next";

// BASE_PATH is injected by the Replit proxy/artifact system (see
// .replit-artifact/artifact.toml [services.env]). It lets this app be served
// under a URL prefix (e.g. "/atlas-next/") instead of the domain root.
const basePath = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

// The dev server is reached through Replit's proxy on a different origin
// than localhost, so Next's dev-time origin check needs the proxy domain(s)
// allow-listed explicitly (Next does not support wildcards here).
const allowedDevOrigins = [
  process.env.REPLIT_DEV_DOMAIN,
  ...(process.env.REPLIT_DOMAINS?.split(",") ?? []),
].filter((origin): origin is string => Boolean(origin));

const nextConfig: NextConfig = {
  basePath: basePath || undefined,
  allowedDevOrigins: allowedDevOrigins.length > 0 ? allowedDevOrigins : undefined,
};

export default nextConfig;

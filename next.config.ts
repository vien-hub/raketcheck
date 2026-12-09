import type { NextConfig } from "next";

// Security response headers sent with every page and Server Action response.
// Content-Type (text/html; charset=utf-8) is set by Next.js itself and is not repeated here.
//   - X-Frame-Options DENY and CSP frame-ancestors 'none': nobody may embed the portal in a frame
//     (clickjacking). Both are sent on purpose; they say the same thing for old and new browsers.
//   - Referrer-Policy: other sites get the origin only, never the path or query of a portal page.
//   - X-Content-Type-Options nosniff: the browser must not guess a different content type.
//   - Permissions-Policy: camera, microphone, location and payment are switched off (uploads use the file picker).
//   - Strict-Transport-Security is NOT set here: Vercel already sends it for every response on its domains, and a
//     second copy from the app could conflict with it.
// Not added: a full Content-Security-Policy. The theme script in app/layout.tsx is inline, so a strict
// script-src needs per-request nonces.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Document uploads are sent through Server Actions (5 MB per file, two files at once).
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
  // Do not announce the framework and version in every response.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

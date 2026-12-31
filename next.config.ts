import type { NextConfig } from "next";

// Exact preview hosts, shared by Next.js dev resources and its HMR connection.
const devHosts = ["localhost", "127.0.0.1", "172.66.14.126"];

// Browser requests stay on this origin; Next.js routes use the configured upstream API.
const connectSources =
  process.env.NODE_ENV === "development"
    ? `'self' ${devHosts.map((host) => `ws://${host}:*`).join(" ")}`
    : "'self'";

const nextConfig: NextConfig = {
  // output: "export",
  // trailingSlash: true,
  allowedDevOrigins: devHosts,
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `connect-src ${connectSources}; form-action 'self';`,
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      { source: "/offline.html", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;

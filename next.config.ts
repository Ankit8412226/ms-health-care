import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Legacy duplicate of /refund-returns
      { source: "/refund_returns", destination: "/refund-returns", permanent: true },
      // Brand pages live at /manufacturer; /brands is the name people (and
      // other pharmacy sites) use, so send it there instead of a 404.
      { source: "/brands", destination: "/manufacturer", permanent: true },
      { source: "/brands/:slug", destination: "/manufacturer/:slug", permanent: true },
      // Salt page that existed under a misspelling before the alias fix.
      { source: "/salt/hydoxyurea", destination: "/salt/hydroxyurea", permanent: true },
    ];
  },
  // Basic hardening headers. HSTS is already sent by Vercel. No CSP here:
  // Razorpay and third-party scripts would need a carefully tested allowlist.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;

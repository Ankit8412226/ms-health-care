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

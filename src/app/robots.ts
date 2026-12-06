import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/auth", "/cart", "/checkout", "/dashboard", "/success"],
    },
    // No `host`: it is a Yandex-only directive that Googlebot ignores, and
    // Search Console flags it as "Rule ignored". The canonical host is already
    // set by each page's canonical URL.
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

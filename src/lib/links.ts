// Canonical public URLs. Shared by client navigation, server pages and the sitemap
// so every link points at the exact URL we ask Google to index.

export const productHref = (p: { slug?: string; id?: string; _id?: string }) =>
  `/product/${encodeURIComponent(p.slug || p.id || p._id || "")}`;

export const blogHref = (b: { slug?: string; id?: string | number; _id?: string }) =>
  `/blog/${encodeURIComponent(String(b.slug || b.id || b._id || ""))}`;

export const categoryHref = (slug: string) => `/category/${encodeURIComponent(slug)}`;

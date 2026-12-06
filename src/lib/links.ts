// Canonical public URLs. Shared by client navigation, server pages and the sitemap
// so every link points at the exact URL we ask Google to index.

export const productHref = (p: { slug?: string; id?: string; _id?: string }) =>
  `/product/${encodeURIComponent(p.slug || p.id || p._id || "")}`;

export const blogHref = (b: { slug?: string; id?: string | number; _id?: string }) =>
  `/blog/${encodeURIComponent(String(b.slug || b.id || b._id || ""))}`;

/** Image alt text for a product: "Veenat 400mg Tablet (Imatinib)". */
export const productAlt = (p: { name?: string; salt?: string }) => {
  // "Imatinib mesylate (100mg)" → "Imatinib mesylate": the strength is already in the name.
  const salt = (p.salt || "").replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
  return salt && salt.length <= 80 && !(p.name || "").toLowerCase().includes(salt.toLowerCase())
    ? `${p.name} (${salt})`
    : p.name || "Medicine";
};

export const categoryHref = (slug: string) => `/category/${encodeURIComponent(slug)}`;

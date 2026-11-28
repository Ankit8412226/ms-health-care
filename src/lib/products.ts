import type { Product } from "@/types";

// Maps a MongoDB product document to the frontend Product shape.
// Lives outside AppContext so server components can use it too.
export function mapApiProduct(p: Record<string, unknown>): Product {
  return {
    id: (p._id as string) || (p.id as string) || "",
    name: (p.name as string) || "",
    slug: (p.slug as string) || "",
    description: (p.description as string) || "",
    shortDescription: (p.shortDescription as string) || "",
    price: (p.price as number) || 0,
    regularPrice: (p.regularPrice as number) || 0,
    onSale: (p.onSale as boolean) || false,
    rating: (p.rating as number) || 0,
    reviewCount: (p.reviewCount as number) || 0,
    category: (p.category as string) || "",
    categoryName: (p.categoryName as string) || "",
    brand: (p.brand as string) || "",
    images: (p.images as Product["images"]) || [],
    image: (p.image as string) || "",
    salt: (p.salt as string) || "",
    dosage: (p.dosage as string) || "",
    manufacturer: (p.manufacturer as string) || "",
    prescriptionRequired: (p.prescriptionRequired as boolean) || false,
    packSize: (p.packSize as string) || "",
    storage: (p.storage as string) || "",
    howToUse: (p.howToUse as string) || "",
    sideEffects: (p.sideEffects as string[]) || [],
    benefits: (p.benefits as string) || "",
  };
}

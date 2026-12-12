import { Stack, useLocalSearchParams } from "expo-router";
import ProductGrid from "@/components/ProductGrid";

export default function CategoryScreen() {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: name || "Medicines" }} />
      <ProductGrid params={{ category: slug, sort: "popular" }} />
    </>
  );
}

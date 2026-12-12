import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";
import { discountPercent, productImage, rupees, saltName } from "@/lib/format";
import type { Product } from "@/lib/types";

export const productRoute = (p: Product) => ({ pathname: "/product/[slug]" as const, params: { slug: p.slug || p._id } });

export default function ProductCard({ product: p, width }: { product: Product; width: number }) {
  const router = useRouter();
  const { cart, addToCart, setQuantity } = useApp();
  const inCart = cart.find((i) => i.product._id === p._id)?.quantity ?? 0;
  const off = discountPercent(p);
  const available = p.price > 0;

  return (
    <Pressable
      onPress={() => router.push(productRoute(p))}
      style={({ pressed }) => [st.card, { width }, pressed && { transform: [{ scale: 0.98 }] }]}
      accessibilityLabel={`${p.name}, ${rupees(p.price)}`}
    >
      <View style={st.imageBox}>
        <Image source={productImage(p) || require("@/assets/images/default-product.png")} style={st.image} contentFit="contain" transition={200} />
        {off >= 5 && (
          <View style={st.off}>
            <Text style={st.offText}>{off}% OFF</Text>
          </View>
        )}
      </View>

      <View style={st.body}>
        {p.prescriptionRequired && (
          <View style={st.rx}>
            <Ionicons name="document-text" size={10} color={C.amber} />
            <Text style={st.rxText}>Rx required</Text>
          </View>
        )}
        <Text style={st.name} numberOfLines={2}>
          {p.name}
        </Text>
        {!!p.salt && (
          <Text style={st.salt} numberOfLines={1}>
            {saltName(p.salt)}
          </Text>
        )}

        <View style={st.priceRow}>
          <Text style={st.price}>{available ? rupees(p.price) : "Price on request"}</Text>
          {off >= 5 && <Text style={st.mrp}>{rupees(p.regularPrice)}</Text>}
        </View>

        {available &&
          (inCart > 0 ? (
            <View style={st.stepper}>
              <Pressable onPress={() => setQuantity(p._id, inCart - 1)} hitSlop={6} style={st.stepBtn} accessibilityLabel="Decrease quantity">
                <Ionicons name="remove" size={18} color="#fff" />
              </Pressable>
              <Text style={st.stepQty}>{inCart}</Text>
              <Pressable onPress={() => setQuantity(p._id, inCart + 1)} hitSlop={6} style={st.stepBtn} accessibilityLabel="Increase quantity">
                <Ionicons name="add" size={18} color="#fff" />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => addToCart(p)} style={({ pressed }) => [st.add, pressed && { backgroundColor: C.primarySoft }]} accessibilityLabel={`Add ${p.name} to cart`}>
              <Text style={st.addText}>ADD</Text>
            </Pressable>
          ))}
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf1ef",
    overflow: "hidden",
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  imageBox: { height: 128, backgroundColor: "#fff", padding: 10, borderBottomWidth: 1, borderBottomColor: "#f1f5f3" },
  image: { width: "100%", height: "100%" },
  off: { position: "absolute", top: 8, left: 8, backgroundColor: "#e6f5ee", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  offText: { color: C.primary, fontSize: 10, fontWeight: "900" },
  body: { padding: 10, paddingTop: 8, flex: 1 },
  rx: { flexDirection: "row", alignItems: "center", gap: 3, alignSelf: "flex-start", backgroundColor: C.amberSoft, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 2, marginBottom: 4 },
  rxText: { color: C.amber, fontSize: 9, fontWeight: "800" },
  name: { fontSize: 13, fontWeight: "800", color: C.text, minHeight: 34, lineHeight: 17 },
  salt: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 8, marginBottom: 8, flexWrap: "wrap" },
  price: { fontSize: 16, fontWeight: "900", color: C.text },
  mrp: { fontSize: 11, color: C.textFaint, textDecorationLine: "line-through" },
  add: { height: 36, borderRadius: 10, borderWidth: 1.5, borderColor: C.primary, alignItems: "center", justifyContent: "center", marginTop: "auto" },
  addText: { color: C.primary, fontWeight: "900", fontSize: 13, letterSpacing: 0.5 },
  stepper: { height: 36, borderRadius: 10, backgroundColor: C.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: "auto" },
  stepBtn: { width: 40, height: 36, alignItems: "center", justifyContent: "center" },
  stepQty: { color: "#fff", fontWeight: "900", fontSize: 15 },
});

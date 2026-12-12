import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProductCard from "@/components/ProductCard";
import Stepper from "@/components/Stepper";
import { Badge, Button, ErrorBox, Loading, type IconName } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { getProduct, getProducts } from "@/lib/api";
import { C } from "@/lib/config";
import { discountPercent, productImage, rupees, saltName } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { cart, addToCart, setQuantity } = useApp();
  const [p, setP] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [others, setOthers] = useState<Product[]>([]);
  const [imgIndex, setImgIndex] = useState(0);

  const load = () =>
    getProduct(slug)
      .then((x) => {
        setError("");
        setP(x);
      })
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Other brands with the same composition (same salt text, ignoring case/spaces).
  useEffect(() => {
    if (!p?.salt) return;
    const norm = (s?: string) => (s || "").toLowerCase().replace(/\s+/g, "");
    getProducts({ search: saltName(p.salt).split(/[ +,]/)[0], limit: 40, sort: "popular" })
      .then((r) => setOthers(r.data.filter((x) => x._id !== p._id && norm(x.salt) === norm(p.salt) && x.price > 0).sort((a, b) => a.price - b.price).slice(0, 10)))
      .catch(() => {});
  }, [p]);

  if (error)
    return (
      <ErrorBox
        message={error}
        onRetry={() => {
          setError("");
          load();
        }}
      />
    );
  if (!p) return <Loading />;

  const images = [productImage(p), ...(p.images || []).map((i) => i.src)].filter((v, i, a) => v && a.indexOf(v) === i);
  const off = discountPercent(p);
  const qty = cart.find((i) => i.product._id === p._id)?.quantity ?? 0;
  const available = p.price > 0;
  const paragraphs = (p.description || p.shortDescription || "").split(/\n{2,}/).map((t) => t.trim()).filter(Boolean);
  const cheaper = others.filter((o) => o.price < p.price);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: "" }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={st.gallery}>
          <FlatList
            data={images.length ? images : [""]}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(u, i) => `${i}-${u}`}
            onMomentumScrollEnd={(e) => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (
              <Image
                source={item || require("@/assets/images/default-product.png")}
                style={{ width, height: 280 }}
                contentFit="contain"
                transition={200}
                accessibilityLabel={p.name}
              />
            )}
          />
          {images.length > 1 && (
            <View style={st.dots}>
              {images.map((_, i) => (
                <View key={i} style={[st.dot, i === imgIndex && st.dotOn]} />
              ))}
            </View>
          )}
        </View>

        <View style={st.body}>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {p.prescriptionRequired && <Badge text="Prescription required" tone="amber" />}
            {!!p.categoryName && <Badge text={p.categoryName} tone="gray" />}
          </View>
          <Text style={st.name}>{p.name}</Text>
          {!!p.salt && (
            <Pressable onPress={() => router.push({ pathname: "/search", params: { q: saltName(p.salt) } })}>
              <Text style={st.salt}>
                Contains: <Text style={{ color: C.primary, fontWeight: "800" }}>{p.salt}</Text>
              </Text>
            </Pressable>
          )}
          <View style={st.meta}>
            {!!p.manufacturer && <Meta icon="business-outline" text={p.manufacturer} />}
            {!!p.packSize && <Meta icon="cube-outline" text={p.packSize} />}
          </View>

          <View style={st.priceBox}>
            {available ? (
              <>
                <Text style={st.price}>{rupees(p.price)}</Text>
                {off >= 1 && (
                  <View style={{ marginLeft: 10 }}>
                    <Text style={st.mrp}>MRP {rupees(p.regularPrice)}</Text>
                    <Text style={st.off}>{off}% off</Text>
                  </View>
                )}
              </>
            ) : (
              <Text style={st.price}>Price on request</Text>
            )}
          </View>
          <Text style={st.inclusive}>Inclusive of all taxes · Cash on Delivery available</Text>

          <View style={st.assure}>
            {[
              { icon: "shield-checkmark" as const, text: "100% genuine" },
              { icon: "cash" as const, text: "Cash on delivery" },
              { icon: "refresh-circle" as const, text: "48-hr damage return" },
            ].map((x) => (
              <View key={x.text} style={st.assureItem}>
                <Ionicons name={x.icon} size={20} color={C.primary} />
                <Text style={st.assureText}>{x.text}</Text>
              </View>
            ))}
          </View>

          {cheaper.length > 0 && (
            <Pressable onPress={() => router.push({ pathname: "/product/[slug]", params: { slug: cheaper[0].slug || cheaper[0]._id } })} style={st.saveTip}>
              <Ionicons name="pricetag-outline" size={18} color={C.primaryDark} />
              <Text style={st.saveTipText}>
                Same salt from {rupees(cheaper[0].price)} ({cheaper[0].name}). Ask your doctor before switching brands.
              </Text>
            </Pressable>
          )}

          {paragraphs.length > 0 && (
            <Section title="About this medicine">
              {paragraphs.map((t, i) => (
                <Text key={i} style={st.para}>
                  {t}
                </Text>
              ))}
            </Section>
          )}
          {!!p.benefits && (
            <Section title="Uses">
              <Text style={st.para}>{p.benefits}</Text>
            </Section>
          )}
          {!!p.howToUse && (
            <Section title="How to use">
              <Text style={st.para}>{p.howToUse}</Text>
            </Section>
          )}
          {!!p.sideEffects?.length && (
            <Section title="Side effects">
              {p.sideEffects.map((s) => (
                <View key={s} style={st.bullet}>
                  <View style={st.bulletDot} />
                  <Text style={[st.para, { flex: 1, marginBottom: 0 }]}>{s}</Text>
                </View>
              ))}
              <Text style={[st.note, { marginTop: 8 }]}>Not everyone gets these. Tell your doctor about any side effect that bothers you.</Text>
            </Section>
          )}
          {!!p.storage && (
            <Section title="Storage">
              <Text style={st.para}>{p.storage}</Text>
            </Section>
          )}

          <Text style={st.note}>
            This information is for general awareness and is not medical advice. Take this medicine only as prescribed by your doctor.
          </Text>
        </View>

        {others.length > 0 && (
          <View style={{ marginTop: 8 }}>
            <Text style={[st.sectionTitle, { paddingHorizontal: 16 }]}>Other brands of {saltName(p.salt)}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingTop: 10 }}>
              {others.map((o) => (
                <ProductCard key={o._id} product={o} width={160} />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {available && (
        <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.barPrice}>{rupees(p.price * Math.max(qty, 1))}</Text>
            <Text style={st.barSub}>{qty > 0 ? `${qty} in cart` : p.packSize || "per pack"}</Text>
          </View>
          {qty > 0 ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Stepper qty={qty} onChange={(n) => setQuantity(p._id, n)} />
              <Button title="Cart" icon="cart" small onPress={() => router.push("/cart")} />
            </View>
          ) : (
            <Button title="Add to cart" icon="cart-outline" onPress={() => addToCart(p)} style={{ paddingHorizontal: 26 }} />
          )}
        </View>
      )}
    </View>
  );
}

function Meta({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Ionicons name={icon} size={15} color={C.textMuted} />
      <Text style={{ fontSize: 13, color: C.textMuted, flexShrink: 1 }}>{text}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={st.section}>
      <Text style={st.sectionTitle}>{title}</Text>
      <View style={{ marginTop: 8 }}>{children}</View>
    </View>
  );
}

const st = StyleSheet.create({
  assure: { flexDirection: "row", backgroundColor: C.primarySoft, borderRadius: 14, paddingVertical: 12, marginTop: 14 },
  assureItem: { flex: 1, alignItems: "center", gap: 4, paddingHorizontal: 4 },
  assureText: { fontSize: 11, fontWeight: "700", color: C.primaryDark, textAlign: "center" },
  gallery: { backgroundColor: "#fff", paddingVertical: 10 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.border },
  dotOn: { backgroundColor: C.primary, width: 16 },
  body: { padding: 16 },
  name: { fontSize: 22, fontWeight: "900", color: C.text, lineHeight: 28 },
  salt: { fontSize: 14, color: C.textMuted, marginTop: 6 },
  meta: { gap: 6, marginTop: 10 },
  priceBox: { flexDirection: "row", alignItems: "center", marginTop: 16 },
  price: { fontSize: 28, fontWeight: "900", color: C.text },
  mrp: { fontSize: 13, color: C.textFaint, textDecorationLine: "line-through" },
  off: { fontSize: 13, color: C.primary, fontWeight: "900" },
  inclusive: { fontSize: 12, color: C.textMuted, marginTop: 4 },
  saveTip: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.primarySoft, padding: 12, borderRadius: 12, marginTop: 14 },
  saveTipText: { flex: 1, fontSize: 13, color: C.primaryDark, lineHeight: 18 },
  section: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginTop: 14, borderWidth: 1, borderColor: "#eef2f0" },
  sectionTitle: { fontSize: 16, fontWeight: "900", color: C.text },
  para: { fontSize: 14, color: "#334155", lineHeight: 21, marginBottom: 8 },
  bullet: { flexDirection: "row", gap: 10, alignItems: "flex-start", marginBottom: 6 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.primary, marginTop: 8 },
  note: { fontSize: 12, color: C.textMuted, lineHeight: 17, marginTop: 14 },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  barPrice: { fontSize: 18, fontWeight: "900", color: C.text },
  barSub: { fontSize: 12, color: C.textMuted },
});

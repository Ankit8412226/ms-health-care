import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProductCard from "@/components/ProductCard";
import { ErrorBox, Loading, SectionTitle, type IconName } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { getCategories, getProducts } from "@/lib/api";
import { FEATURED_CATEGORIES, HIDDEN_CATEGORIES, categoryStyle } from "@/lib/categoryStyle";
import { C, DELIVERY, SUPPORT_WHATSAPP } from "@/lib/config";
import type { Category, Product } from "@/lib/types";

const TRUST: { icon: IconName; label: string }[] = [
  { icon: "shield-checkmark", label: "100% genuine" },
  { icon: "cash", label: "Cash on delivery" },
  { icon: "medkit", label: "Pharmacist checked" },
  { icon: "headset", label: "24/7 support" },
];

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "camera", title: "Upload", text: "Prescription or medicine name" },
  { icon: "call", title: "We confirm", text: "Pharmacist checks & calls" },
  { icon: "cube", title: "Delivered", text: "Pay cash or online" },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function Home() {
  const router = useRouter();
  const { user, cartCount } = useApp();
  const { width } = useWindowDimensions();
  const tileW = (width - 16 * 2 - 10 * 3) / 4;
  const cardW = (width - 16 * 2 - 12) / 2;
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([getProducts({ limit: 20, sort: "popular" }), getCategories()])
        .then(([p, c]) => {
          setError("");
          setProducts(p.data);
          const visible = c.filter((x) => !HIDDEN_CATEGORIES.includes(x.slug));
          const rank = (slug: string) => (FEATURED_CATEGORIES.includes(slug) ? FEATURED_CATEGORIES.indexOf(slug) : 99);
          setCats([...visible].sort((a, b) => rank(a.slug) - rank(b.slug)).slice(0, 8));
        })
        .catch((e) => setError((e as Error).message))
        .finally(() => {
          setLoading(false);
          setRefreshing(false);
        }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // White status-bar icons over the green header while this tab is visible.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle("dark");
    }, [])
  )

  const openWhatsApp = () => Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}`);

  const header = (
    <View>
      {/* Green top area: logo, greeting, search */}
      <View style={st.topArea}>
        <View style={st.top}>
          <View style={st.logoPill}>
            <Image source={require("@/assets/images/logo.png")} style={st.logo} contentFit="contain" accessibilityLabel="Onco Life India" />
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable onPress={openWhatsApp} style={st.roundBtn} accessibilityLabel="Chat on WhatsApp">
              <Ionicons name="logo-whatsapp" size={20} color="#fff" />
            </Pressable>
            <Pressable onPress={() => router.push("/cart")} style={st.roundBtn} accessibilityLabel={`Cart, ${cartCount} items`}>
              <Ionicons name="bag-handle-outline" size={20} color="#fff" />
              {cartCount > 0 && (
                <View style={st.dot}>
                  <Text style={st.dotText}>{cartCount > 9 ? "9+" : cartCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
        <Text style={st.hello}>
          {greeting()}
          {user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
        </Text>
        <Text style={st.helloSub}>Genuine medicines, delivered across India</Text>

        <Pressable onPress={() => router.push("/search")} style={st.search} accessibilityRole="search">
          <Ionicons name="search" size={20} color={C.primary} />
          <Text style={st.searchText}>Search medicine or salt name</Text>
        </Pressable>
      </View>

      {/* Trust row */}
      <View style={st.trustCard}>
        {TRUST.map((t) => (
          <View key={t.label} style={st.trust}>
            <View style={st.trustIcon}>
              <Ionicons name={t.icon} size={18} color={C.primary} />
            </View>
            <Text style={st.trustText}>{t.label}</Text>
          </View>
        ))}
      </View>

      {/* Prescription hero */}
      <Pressable onPress={() => router.push("/upload")} style={({ pressed }) => [st.hero, pressed && { opacity: 0.95 }]}>
        <View style={st.heroCircle1} />
        <View style={st.heroCircle2} />
        <View style={{ flex: 1 }}>
          <View style={st.heroTag}>
            <Text style={st.heroTagText}>FASTEST WAY TO ORDER</Text>
          </View>
          <Text style={st.heroTitle}>Have a prescription?</Text>
          <Text style={st.heroText}>Upload a photo. Our pharmacist will prepare your order and call you.</Text>
          <View style={st.heroBtn}>
            <Ionicons name="camera" size={16} color={C.primary} />
            <Text style={st.heroBtnText}>Upload now</Text>
          </View>
        </View>
        <View style={st.heroIcon}>
          <Ionicons name="document-text" size={44} color={C.primary} />
        </View>
      </Pressable>

      {/* Categories grid */}
      {cats.length > 0 && (
        <View style={st.section}>
          <SectionTitle title="Shop by category" action="See all" onAction={() => router.push("/categories")} />
          <View style={st.catGrid}>
            {cats.map((c) => {
              const cs = categoryStyle(c.slug);
              return (
                <Pressable
                  key={c._id}
                  onPress={() => router.push({ pathname: "/category/[slug]", params: { slug: c.slug, name: c.name } })}
                  style={({ pressed }) => [{ width: tileW, alignItems: "center" }, pressed && { opacity: 0.7 }]}
                >
                  <View style={[st.catIcon, { backgroundColor: cs.bg }]}>
                    <Ionicons name={cs.icon} size={26} color={cs.color} />
                  </View>
                  <Text style={st.catText} numberOfLines={2}>
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* Offer strip */}
      <View style={st.offer}>
        <Ionicons name="pricetag" size={18} color={C.amber} />
        <Text style={st.offerText}>
          Extra <Text style={{ fontWeight: "900" }}>2% off</Text> with code <Text style={st.code}>HEALTH2</Text> · Free delivery on prepaid orders above{" "}
          {`₹${DELIVERY.freeAboveSubtotal.toLocaleString("en-IN")}`}
        </Text>
      </View>

      {/* How it works */}
      <View style={st.section}>
        <SectionTitle title="How it works" />
        <View style={st.steps}>
          {STEPS.map((x, i) => (
            <View key={x.title} style={st.step}>
              <View style={st.stepIcon}>
                <Ionicons name={x.icon} size={20} color="#fff" />
                <View style={st.stepNum}>
                  <Text style={st.stepNumText}>{i + 1}</Text>
                </View>
              </View>
              <Text style={st.stepTitle}>{x.title}</Text>
              <Text style={st.stepText}>{x.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[st.section, { marginBottom: 0 }]}>
        <SectionTitle title="Popular medicines" action="Search all" onAction={() => router.push("/search")} />
        {error ? <ErrorBox message={error} onRetry={load} /> : null}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <Loading />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: C.primary }}>
      <FlatList
        data={products}
        keyExtractor={(p) => p._id}
        numColumns={2}
        ListHeaderComponent={header}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
        style={{ backgroundColor: C.bg }}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        renderItem={({ item }) => <ProductCard product={item} width={cardW} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor="#fff"
            colors={[C.primary]}
          />
        }
        ListFooterComponent={
          <View style={st.help}>
            <View style={st.helpIcon}>
              <Ionicons name="chatbubbles" size={24} color={C.primary} />
            </View>
            <Text style={st.helpTitle}>Can’t find your medicine?</Text>
            <Text style={st.helpText}>Message us on WhatsApp with the medicine name or prescription. Our pharmacists will help.</Text>
            <Pressable onPress={openWhatsApp} style={st.helpBtn}>
              <Ionicons name="logo-whatsapp" size={18} color="#fff" />
              <Text style={st.helpBtnText}>Chat on WhatsApp</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  topArea: { backgroundColor: C.primary, paddingHorizontal: 16, paddingBottom: 18, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 6, paddingBottom: 14 },
  logoPill: { backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 },
  logo: { width: 132, height: 32 },
  roundBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: "#f59e0b", alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: C.primary },
  dotText: { color: "#fff", fontSize: 9, fontWeight: "900" },
  hello: { color: "#fff", fontSize: 22, fontWeight: "900" },
  helloSub: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginTop: 2, marginBottom: 14 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  searchText: { color: C.textFaint, fontSize: 15, flex: 1 },
  trustCard: { flexDirection: "row", marginHorizontal: 16, marginTop: 14, marginBottom: 16, backgroundColor: "#fff", borderRadius: 18, paddingVertical: 12, borderWidth: 1, borderColor: "#edf1ef" },
  trust: { flex: 1, alignItems: "center", gap: 6, paddingHorizontal: 2 },
  trustIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: "center", justifyContent: "center" },
  trustText: { fontSize: 10.5, fontWeight: "700", color: C.text, textAlign: "center" },
  hero: {
    marginHorizontal: 16,
    marginBottom: 22,
    backgroundColor: "#0b6b45",
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  heroCircle1: { position: "absolute", width: 180, height: 180, borderRadius: 90, backgroundColor: "rgba(255,255,255,0.07)", right: -50, top: -60 },
  heroCircle2: { position: "absolute", width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(255,255,255,0.06)", right: 40, bottom: -70 },
  heroTag: { alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.16)", borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, marginBottom: 8 },
  heroTagText: { color: "#fff", fontSize: 9.5, fontWeight: "900", letterSpacing: 0.8 },
  heroTitle: { color: "#fff", fontSize: 19, fontWeight: "900" },
  heroText: { color: "rgba(255,255,255,0.88)", fontSize: 13, marginTop: 5, lineHeight: 18, paddingRight: 6 },
  heroBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9, marginTop: 14 },
  heroBtnText: { color: C.primary, fontWeight: "900", fontSize: 13 },
  heroIcon: { width: 76, height: 76, borderRadius: 22, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", transform: [{ rotate: "-8deg" }] },
  section: { paddingHorizontal: 16, marginBottom: 22 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, rowGap: 14 },
  catIcon: { width: 62, height: 62, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  catText: { fontSize: 11, fontWeight: "700", color: C.text, textAlign: "center", lineHeight: 14 },
  offer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 22,
    backgroundColor: C.amberSoft,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fde68a",
    borderStyle: "dashed",
  },
  offerText: { flex: 1, fontSize: 12.5, color: "#78350f", lineHeight: 18 },
  code: { fontWeight: "900", color: C.amber, letterSpacing: 0.5 },
  steps: { flexDirection: "row", gap: 10 },
  step: { flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12, borderWidth: 1, borderColor: "#edf1ef" },
  stepIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: C.primary, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  stepNum: { position: "absolute", top: -5, right: -5, width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.primary, alignItems: "center", justifyContent: "center" },
  stepNumText: { fontSize: 10, fontWeight: "900", color: C.primary },
  stepTitle: { fontSize: 13, fontWeight: "900", color: C.text },
  stepText: { fontSize: 11, color: C.textMuted, marginTop: 2, lineHeight: 15 },
  help: { margin: 16, marginTop: 20, backgroundColor: "#fff", borderRadius: 22, padding: 20, borderWidth: 1, borderColor: "#edf1ef", alignItems: "center" },
  helpIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  helpTitle: { fontSize: 17, fontWeight: "900", color: C.text },
  helpText: { fontSize: 13, color: C.textMuted, marginTop: 4, lineHeight: 19, textAlign: "center" },
  helpBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#25D366", borderRadius: 14, height: 48, marginTop: 14, alignSelf: "stretch" },
  helpBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});

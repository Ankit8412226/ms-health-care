import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Stepper from "@/components/Stepper";
import { productRoute } from "@/components/ProductCard";
import { Button, Card, Empty, Row } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C, DELIVERY } from "@/lib/config";
import { cartTotals, productImage, rupees } from "@/lib/format";

export default function Cart() {
  const router = useRouter();
  const { cart, setQuantity, user, coupon, applyCoupon, removeCoupon } = useApp();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");

  if (cart.length === 0) {
    return (
      <Empty
        icon="cart-outline"
        title="Your cart is empty"
        text="Search for your medicine or upload a prescription and we'll help you order."
        action={
          <View style={{ gap: 10 }}>
            <Button title="Search medicines" icon="search" onPress={() => router.push("/search")} />
            <Button title="Upload prescription" variant="light" icon="document-text-outline" onPress={() => router.push("/upload")} />
          </View>
        }
      />
    );
  }

  const t = cartTotals(cart, coupon?.percent ?? 0, "online");
  const needsRx = cart.some((i) => i.product.prescriptionRequired);
  const toFree = DELIVERY.freeAboveSubtotal - (t.subtotal - t.discount);

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={cart}
        keyExtractor={(i) => i.product._id}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 140 }}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(productRoute(item.product))} style={st.item}>
            <Image source={productImage(item.product) || require("@/assets/images/default-product.png")} style={st.img} contentFit="contain" />
            <View style={{ flex: 1 }}>
              <Text style={st.name} numberOfLines={2}>
                {item.product.name}
              </Text>
              {item.product.prescriptionRequired && <Text style={st.rx}>Prescription required</Text>}
              <View style={st.itemBottom}>
                <Text style={st.price}>{rupees(item.product.price * item.quantity)}</Text>
                <Stepper qty={item.quantity} onChange={(n) => setQuantity(item.product._id, n)} />
              </View>
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <View style={{ gap: 12, marginTop: 6 }}>
            {needsRx && (
              <View style={st.notice}>
                <Ionicons name="document-text-outline" size={18} color={C.amber} />
                <Text style={st.noticeText}>Some items need a prescription. You can attach it at checkout.</Text>
              </View>
            )}

            <Card>
              {coupon ? (
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: "800", color: C.primaryDark }}>
                    {coupon.code} applied · {coupon.percent}% off
                  </Text>
                  <Pressable onPress={removeCoupon} hitSlop={8}>
                    <Text style={{ color: C.danger, fontWeight: "800" }}>Remove</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TextInput
                    value={code}
                    onChangeText={(v) => {
                      setCode(v);
                      setCodeError("");
                    }}
                    placeholder="Coupon code"
                    placeholderTextColor={C.textFaint}
                    autoCapitalize="characters"
                    style={st.coupon}
                  />
                  <Button
                    title="Apply"
                    small
                    variant="light"
                    onPress={() => (applyCoupon(code) ? setCode("") : setCodeError("This coupon code is not valid."))}
                    style={{ minHeight: 44 }}
                  />
                </View>
              )}
              {codeError ? <Text style={{ color: C.danger, fontSize: 12, marginTop: 6 }}>{codeError}</Text> : null}
            </Card>

            <Card>
              <Row label="Item total" value={rupees(t.subtotal)} />
              {t.discount > 0 && <Row label="Coupon discount" value={`−${rupees(t.discount)}`} color={C.primary} />}
              <Row label="Delivery (prepaid)" value={t.deliveryFee === 0 ? "FREE" : rupees(t.deliveryFee)} color={t.deliveryFee === 0 ? C.primary : undefined} />
              <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
              <Row label="To pay" value={rupees(t.total)} bold />
              <Text style={st.small}>
                {toFree > 0 ? `Add ${rupees(toFree)} more for free delivery on prepaid orders. ` : ""}Cash on Delivery has a ₹{DELIVERY.codFee} fee.
              </Text>
            </Card>
          </View>
        }
      />
      <View style={st.bar}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: "900", color: C.text }}>{rupees(t.total)}</Text>
          <Text style={{ fontSize: 12, color: C.textMuted }}>{cart.length} item{cart.length > 1 ? "s" : ""}</Text>
        </View>
        <Button
          title="Checkout"
          icon="arrow-forward"
          onPress={() => (user ? router.push("/checkout") : router.push({ pathname: "/login", params: { next: "/checkout" } }))}
          style={{ paddingHorizontal: 28 }}
        />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  item: { flexDirection: "row", gap: 12, backgroundColor: "#fff", borderRadius: 16, padding: 12, borderWidth: 1, borderColor: "#eef2f0" },
  img: { width: 72, height: 72, borderRadius: 10, backgroundColor: "#f8faf9" },
  name: { fontSize: 14, fontWeight: "800", color: C.text },
  rx: { fontSize: 11, color: C.amber, fontWeight: "700", marginTop: 3 },
  itemBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  price: { fontSize: 16, fontWeight: "900", color: C.text },
  notice: { flexDirection: "row", gap: 8, backgroundColor: C.amberSoft, borderRadius: 12, padding: 12 },
  noticeText: { flex: 1, color: C.amber, fontSize: 13, lineHeight: 18 },
  coupon: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 14, color: C.text },
  small: { fontSize: 12, color: C.textMuted, marginTop: 8, lineHeight: 17 },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
});

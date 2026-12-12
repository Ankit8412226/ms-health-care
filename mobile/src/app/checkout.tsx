import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Empty, ErrorBox, Row } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C, DELIVERY } from "@/lib/config";
import { cartTotals, rupees } from "@/lib/format";
import { pickAndUploadPrescription } from "@/lib/upload";

export default function Checkout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, cart, coupon, addresses, loadAddresses, prescriptions, savePrescription, placeOrder, createRazorpayOrder } = useApp();
  const [chosenAddressId, setAddressId] = useState<string>("");
  const [rxUrl, setRxUrl] = useState<string>("");
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const placing = useRef(false);

  // Refresh addresses when coming back from "Add address".
  useFocusEffect(
    useCallback(() => {
      loadAddresses().catch(() => {});
    }, [loadAddresses])
  );

  // The chosen address, or the default (else the newest) one.
  const addressId = addresses.some((a) => a.id === chosenAddressId)
    ? chosenAddressId
    : (addresses.find((a) => a.isDefault) ?? addresses[addresses.length - 1])?.id ?? "";

  if (!user) {
    return <Empty icon="person-outline" title="Please sign in" action={<Button title="Sign in" onPress={() => router.replace({ pathname: "/login", params: { next: "/checkout" } })} />} />;
  }
  if (cart.length === 0) {
    return <Empty icon="cart-outline" title="Your cart is empty" action={<Button title="Browse medicines" onPress={() => router.replace("/")} />} />;
  }

  const needsRx = cart.some((i) => i.product.prescriptionRequired);
  const t = cartTotals(cart, coupon?.percent ?? 0, payment);
  const recentRx = prescriptions.slice(0, 6);

  const uploadRx = async (source: "camera" | "library") => {
    setUploading(true);
    setError("");
    try {
      const url = await pickAndUploadPrescription(source, user.token, savePrescription);
      if (url) setRxUrl(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (placing.current) return;
    if (!addressId) return setError("Please add a delivery address.");
    placing.current = true;
    setBusy(true);
    setError("");
    const input = { addressId, payment, prescriptionUrl: rxUrl || undefined };
    try {
      if (payment === "cod") {
        const order = await placeOrder(input);
        router.replace({ pathname: "/order-success", params: { id: order.id } });
      } else {
        const rzp = await createRazorpayOrder(input);
        router.push({
          pathname: "/payment",
          params: {
            rzpOrderId: rzp.id,
            amount: String(rzp.amount),
            currency: rzp.currency,
            keyId: rzp.keyId,
            addressId,
            prescriptionUrl: rxUrl,
          },
        });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      placing.current = false;
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 150 }}>
        {/* Address */}
        <Card>
          <View style={st.cardHead}>
            <Text style={st.h}>Delivery address</Text>
            <Pressable onPress={() => router.push("/address-new")} hitSlop={8}>
              <Text style={st.link}>+ Add new</Text>
            </Pressable>
          </View>
          {addresses.length === 0 ? (
            <Button title="Add delivery address" icon="location-outline" variant="light" onPress={() => router.push("/address-new")} />
          ) : (
            addresses.map((a) => (
              <Pressable key={a.id} onPress={() => setAddressId(a.id)} style={[st.option, addressId === a.id && st.optionOn]}>
                <Ionicons name={addressId === a.id ? "radio-button-on" : "radio-button-off"} size={20} color={addressId === a.id ? C.primary : C.textFaint} />
                <View style={{ flex: 1 }}>
                  <Text style={st.optTitle}>
                    {a.name} · {a.phone}
                  </Text>
                  <Text style={st.optSub}>
                    {a.flat}, {a.area}, {a.city} – {a.pincode}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </Card>

        {/* Prescription */}
        {needsRx && (
          <Card>
            <Text style={st.h}>Prescription</Text>
            <Text style={[st.optSub, { marginBottom: 10 }]}>
              Your cart has prescription medicines. Attach a valid prescription; our pharmacist checks it before dispatch.
            </Text>
            {recentRx.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 10 }}>
                {recentRx.map((rx) => (
                  <Pressable key={rx.id} onPress={() => setRxUrl(rxUrl === rx.url ? "" : rx.url)} style={[st.rx, rxUrl === rx.url && st.rxOn]}>
                    <Image source={rx.url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                    {rxUrl === rx.url && (
                      <View style={st.rxCheck}>
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button title="Take photo" small icon="camera-outline" variant="light" onPress={() => uploadRx("camera")} loading={uploading} style={{ flex: 1 }} />
              <Button title="Gallery" small icon="images-outline" variant="light" onPress={() => uploadRx("library")} disabled={uploading} style={{ flex: 1 }} />
            </View>
            {!rxUrl && <Text style={st.warn}>You can also place the order now and share the prescription later; it will be dispatched after verification.</Text>}
            {!!rxUrl && <Text style={[st.warn, { color: C.primaryDark }]}>✓ Prescription attached</Text>}
          </Card>
        )}

        {/* Payment */}
        <Card>
          <Text style={st.h}>Payment</Text>
          <PayOption
            selected={payment === "cod"}
            onPress={() => setPayment("cod")}
            icon="cash-outline"
            title="Cash on Delivery"
            sub={`Pay when it arrives · ₹${DELIVERY.codFee} COD fee`}
          />
          <PayOption
            selected={payment === "online"}
            onPress={() => setPayment("online")}
            icon="card-outline"
            title="Pay online"
            sub={`UPI, cards, net banking · free delivery above ${rupees(DELIVERY.freeAboveSubtotal)}`}
          />
        </Card>

        {/* Summary */}
        <Card>
          <Text style={st.h}>Bill summary</Text>
          <Row label={`Items (${cart.reduce((s, i) => s + i.quantity, 0)})`} value={rupees(t.subtotal)} />
          {t.discount > 0 && <Row label={`Coupon ${coupon?.code}`} value={`−${rupees(t.discount)}`} color={C.primary} />}
          <Row label={payment === "cod" ? "COD & delivery fee" : "Delivery"} value={t.deliveryFee === 0 ? "FREE" : rupees(t.deliveryFee)} color={t.deliveryFee === 0 ? C.primary : undefined} />
          <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
          <Row label="Total" value={rupees(t.total)} bold />
        </Card>

        {error ? <ErrorBox message={error} /> : null}
      </ScrollView>

      <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: "900", color: C.text }}>{rupees(t.total)}</Text>
          <Text style={{ fontSize: 12, color: C.textMuted }}>{payment === "cod" ? "Cash on Delivery" : "Pay online"}</Text>
        </View>
        <Button
          title={payment === "cod" ? "Place order" : "Pay now"}
          icon={payment === "cod" ? "checkmark-circle-outline" : "lock-closed-outline"}
          onPress={submit}
          loading={busy}
          disabled={!addressId || uploading}
          style={{ paddingHorizontal: 26 }}
        />
      </View>
    </View>
  );
}

function PayOption({ selected, onPress, icon, title, sub }: { selected: boolean; onPress: () => void; icon: "cash-outline" | "card-outline"; title: string; sub: string }) {
  return (
    <Pressable onPress={onPress} style={[st.option, selected && st.optionOn]}>
      <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={20} color={selected ? C.primary : C.textFaint} />
      <Ionicons name={icon} size={22} color={C.text} />
      <View style={{ flex: 1 }}>
        <Text style={st.optTitle}>{title}</Text>
        <Text style={st.optSub}>{sub}</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  h: { fontSize: 16, fontWeight: "900", color: C.text, marginBottom: 6 },
  link: { color: C.primary, fontWeight: "800", fontSize: 13 },
  option: { flexDirection: "row", gap: 10, alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginTop: 8 },
  optionOn: { borderColor: C.primary, backgroundColor: C.primarySoft },
  optTitle: { fontSize: 14, fontWeight: "800", color: C.text },
  optSub: { fontSize: 12, color: C.textMuted, marginTop: 2, lineHeight: 17 },
  rx: { width: 72, height: 72, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: "#f1f5f4" },
  rxOn: { borderColor: C.primary },
  rxCheck: { position: "absolute", right: 4, top: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  warn: { fontSize: 12, color: C.amber, marginTop: 10, lineHeight: 17 },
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
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
});

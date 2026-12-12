import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import CancelReasonModal from "@/components/CancelReasonModal";
import { productRoute } from "@/components/ProductCard";
import { Badge, Button, Card, Empty, Row } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { useFocusRefresh } from "@/lib/useFocusRefresh";
import { C, SUPPORT_WHATSAPP } from "@/lib/config";
import { formatDate, rupees } from "@/lib/format";
import { CANCEL_REASONS, STATUS_TONE, canCancel } from "@/lib/orderStatus";

const STEPS = ["Placed", "Processing", "Out for Delivery", "Delivered"] as const;

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { orders, cancelOrder, loadOrders } = useApp();
  useFocusRefresh(() => loadOrders().catch(() => {}));
  const order = orders.find((o) => o.id === id);
  const [showCancel, setShowCancel] = useState(false);

  if (!order) return <Empty icon="receipt-outline" title="Order not found" action={<Button title="My orders" onPress={() => router.replace("/orders")} />} />;

  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const a = order.address;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
      <Card>
        <View style={st.row}>
          <Text style={st.id}>{order.id}</Text>
          <Badge text={order.status} tone={STATUS_TONE[order.status] ?? "gray"} />
        </View>
        <Text style={st.muted}>Placed on {formatDate(order.createdAt)}</Text>

        {order.status === "Cancelled" ? (
          <View style={st.cancelled}>
            <Text style={{ color: C.danger, fontWeight: "800" }}>{order.cancelledBy === "admin" ? "Cancelled by Onco Life India" : "You cancelled this order"}</Text>
            {!!order.cancellationReason && <Text style={{ color: C.danger, marginTop: 2 }}>Reason: {order.cancellationReason}</Text>}
          </View>
        ) : (
          <View style={st.steps}>
            {STEPS.map((s, i) => (
              <View key={s} style={st.step}>
                <View style={[st.stepDot, i <= stepIndex && st.stepDotOn]}>
                  {i <= stepIndex && <Ionicons name="checkmark" size={12} color="#fff" />}
                </View>
                <Text style={[st.stepText, i <= stepIndex && { color: C.text, fontWeight: "800" }]}>{s}</Text>
              </View>
            ))}
          </View>
        )}

        {!!order.trackingUrl && (
          <Button title={`Track with ${order.courierName || "courier"}`} icon="navigate-outline" variant="light" small onPress={() => Linking.openURL(order.trackingUrl!)} style={{ marginTop: 12 }} />
        )}
      </Card>

      <Card>
        <Text style={st.h}>Items</Text>
        {order.items.map((i) => (
          <Pressable key={i.product._id} onPress={() => i.product.slug && router.push(productRoute(i.product))} style={st.item}>
            <Text style={st.itemName} numberOfLines={2}>
              {i.product.name} <Text style={st.muted}>×{i.quantity}</Text>
            </Text>
            <Text style={st.itemPrice}>{rupees((i.product.price || 0) * i.quantity)}</Text>
          </Pressable>
        ))}
        <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
        <Row label="Item total" value={rupees(order.subtotal)} />
        {order.discount > 0 && <Row label="Discount" value={`−${rupees(order.discount)}`} color={C.primary} />}
        <Row label="Delivery / COD fee" value={order.deliveryFee ? rupees(order.deliveryFee) : "FREE"} />
        <Row label="Total" value={rupees(order.total)} bold />
        <Text style={[st.muted, { marginTop: 6 }]}>
          {order.paymentMethod === "COD" ? "Cash on Delivery" : "Paid online"}
          {order.paymentStatus ? ` · Payment ${order.paymentStatus.toLowerCase()}` : ""}
        </Text>
      </Card>

      {a && (
        <Card>
          <Text style={st.h}>Delivery address</Text>
          <Text style={st.addr}>
            {a.name} · {a.phone}
            {"\n"}
            {[a.flat, a.area, a.city].filter(Boolean).join(", ")} – {a.pincode}
          </Text>
        </Card>
      )}

      {order.items.some((i) => i.product.prescriptionRequired) && (
        <Card>
          <Text style={st.h}>Prescription</Text>
          <Text style={st.muted}>
            {order.prescriptionUrl
              ? `Attached · ${order.prescriptionStatus === "Approved" ? "Approved" : order.prescriptionStatus === "Rejected" ? "Rejected – please contact us" : "Under review"}`
              : "Not attached yet. Please send your prescription on WhatsApp with this order ID."}
          </Text>
        </Card>
      )}

      <Button title="Need help with this order?" icon="logo-whatsapp" variant="outline" onPress={() => Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(`Hello, I need help with order ${order.id}.`)}`)} />
      {canCancel(order) && <Button title="Cancel order" variant="danger" onPress={() => setShowCancel(true)} />}

      <CancelReasonModal
        visible={showCancel}
        orderId={order.id}
        reasons={CANCEL_REASONS}
        note={order.paymentStatus === "Paid" ? "You paid online for this order. Our team will contact you about the refund." : undefined}
        onClose={() => setShowCancel(false)}
        onConfirm={(r) => cancelOrder(order.id, r)}
      />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  id: { fontSize: 15, fontWeight: "900", color: C.text },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 4, lineHeight: 18 },
  h: { fontSize: 16, fontWeight: "900", color: C.text, marginBottom: 8 },
  cancelled: { backgroundColor: C.dangerSoft, borderRadius: 12, padding: 12, marginTop: 12 },
  steps: { marginTop: 14, gap: 10 },
  step: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.border, alignItems: "center", justifyContent: "center" },
  stepDotOn: { backgroundColor: C.primary, borderColor: C.primary },
  stepText: { fontSize: 14, color: C.textFaint },
  item: { flexDirection: "row", justifyContent: "space-between", gap: 10, paddingVertical: 6 },
  itemName: { flex: 1, fontSize: 14, color: C.text, fontWeight: "600" },
  itemPrice: { fontSize: 14, fontWeight: "800", color: C.text },
  addr: { fontSize: 14, color: C.text, lineHeight: 21 },
});

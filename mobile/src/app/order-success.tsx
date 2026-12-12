import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";
import { rupees } from "@/lib/format";

export default function OrderSuccess() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useApp();
  const order = orders.find((o) => o.id === id);
  const needsRx = order?.items.some((i) => i.product.prescriptionRequired) && !order?.prescriptionUrl;

  return (
    <View style={st.wrap}>
      <View style={st.icon}>
        <Ionicons name="checkmark" size={52} color="#fff" />
      </View>
      <Text style={st.title}>Order placed!</Text>
      <Text style={st.sub}>Order ID: {id}</Text>
      {order && (
        <Text style={st.sub}>
          {rupees(order.total)} · {order.paymentMethod === "COD" ? "Cash on Delivery" : "Paid online"}
        </Text>
      )}
      <Text style={st.text}>
        Our pharmacist will check your order{order?.prescriptionUrl ? " and prescription" : ""}. You’ll get a tracking link once it is dispatched.
      </Text>
      {needsRx && (
        <View style={st.warn}>
          <Ionicons name="document-text-outline" size={18} color={C.amber} />
          <Text style={st.warnText}>This order needs a prescription. Upload it from the Upload Rx tab or send it to us on WhatsApp.</Text>
        </View>
      )}
      <View style={{ alignSelf: "stretch", gap: 10, marginTop: 24 }}>
        <Button title="View order" onPress={() => router.replace({ pathname: "/order/[id]", params: { id } })} />
        <Button title="Continue shopping" variant="outline" onPress={() => router.dismissTo("/")} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  icon: { width: 96, height: 96, borderRadius: 48, backgroundColor: C.primary, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 26, fontWeight: "900", color: C.text },
  sub: { fontSize: 14, color: C.textMuted, marginTop: 6, fontWeight: "700" },
  text: { fontSize: 14, color: C.textMuted, textAlign: "center", marginTop: 16, lineHeight: 21 },
  warn: { flexDirection: "row", gap: 8, backgroundColor: C.amberSoft, borderRadius: 12, padding: 12, marginTop: 16 },
  warnText: { flex: 1, color: C.amber, fontSize: 13, lineHeight: 18 },
});

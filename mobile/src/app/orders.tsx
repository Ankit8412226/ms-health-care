import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Badge, Button, Empty, ErrorBox } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { useFocusRefresh } from "@/lib/useFocusRefresh";
import { C } from "@/lib/config";
import { formatDate, rupees } from "@/lib/format";
import { STATUS_TONE } from "@/lib/orderStatus";

export default function Orders() {
  const router = useRouter();
  const { user, orders, loadOrders } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      await loadOrders();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  };
  // Fresh status every time the screen opens (admins may have updated it).
  useFocusRefresh(() => {
    if (user) loadOrders().catch((e) => setError(e.message));
  });

  if (!user) return <Empty icon="receipt-outline" title="Sign in to see your orders" action={<Button title="Sign in" onPress={() => router.push("/login")} />} />;

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.primary} />}
      ListHeaderComponent={error ? <ErrorBox message={error} onRetry={refresh} /> : undefined}
      ListEmptyComponent={
        !refreshing ? <Empty icon="receipt-outline" title="No orders yet" text="Your orders will appear here." action={<Button title="Browse medicines" onPress={() => router.dismissTo("/")} />} /> : undefined
      }
      renderItem={({ item: o }) => (
        <Pressable onPress={() => router.push({ pathname: "/order/[id]", params: { id: o.id } })} style={({ pressed }) => [st.card, pressed && { opacity: 0.9 }]}>
          <View style={st.row}>
            <Text style={st.id}>{o.id}</Text>
            <Badge text={o.status} tone={STATUS_TONE[o.status] ?? "gray"} />
          </View>
          <Text style={st.items} numberOfLines={2}>
            {o.items.map((i) => `${i.product.name} ×${i.quantity}`).join(", ")}
          </Text>
          <View style={st.row}>
            <Text style={st.date}>{formatDate(o.createdAt)}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text style={st.total}>{rupees(o.total)}</Text>
              <Ionicons name="chevron-forward" size={16} color={C.textFaint} />
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#eef2f0", gap: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  id: { fontSize: 13, fontWeight: "800", color: C.text },
  items: { fontSize: 13, color: C.textMuted, lineHeight: 18 },
  date: { fontSize: 12, color: C.textFaint },
  total: { fontSize: 16, fontWeight: "900", color: C.text },
});

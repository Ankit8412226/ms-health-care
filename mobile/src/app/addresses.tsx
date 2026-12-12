import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Badge, Button, Empty } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

export default function Addresses() {
  const router = useRouter();
  const { addresses, deleteAddress } = useApp();

  return (
    <FlatList
      data={addresses}
      keyExtractor={(a) => a.id}
      contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
      ListEmptyComponent={<Empty icon="location-outline" title="No saved addresses" text="Add an address to speed up checkout." />}
      renderItem={({ item: a }) => (
        <View style={st.card}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={st.name}>{a.name}</Text>
              {a.isDefault && <Badge text="Default" />}
            </View>
            <Text style={st.text}>{a.phone}</Text>
            <Text style={st.text}>
              {a.flat}, {a.area}, {a.city} – {a.pincode}
            </Text>
          </View>
          <Pressable
            hitSlop={10}
            accessibilityLabel="Delete address"
            onPress={() =>
              Alert.alert("Delete this address?", undefined, [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => deleteAddress(a.id).catch((e) => Alert.alert("Could not delete", e.message)) },
              ])
            }
          >
            <Ionicons name="trash-outline" size={20} color={C.danger} />
          </Pressable>
        </View>
      )}
      ListFooterComponent={<Button title="Add new address" icon="add" variant="light" onPress={() => router.push("/address-new")} style={{ marginTop: 6 }} />}
    />
  );
}

const st = StyleSheet.create({
  card: { flexDirection: "row", gap: 12, backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#eef2f0" },
  name: { fontSize: 15, fontWeight: "800", color: C.text },
  text: { fontSize: 13, color: C.textMuted, marginTop: 3, lineHeight: 18 },
});

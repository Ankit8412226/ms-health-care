import Ionicons from "@expo/vector-icons/Ionicons";
import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, type IconName } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C, LINKS, SUPPORT_PHONE, SUPPORT_WHATSAPP } from "@/lib/config";

export default function Account() {
  const router = useRouter();
  const { user, logout, orders, prescriptions, addresses } = useApp();

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
      {user ? (
        <Card style={st.profile}>
          <View style={st.avatar}>
            <Text style={st.avatarText}>{user.name.trim().charAt(0).toUpperCase() || "U"}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.name}>{user.name}</Text>
            <Text style={st.sub}>{user.email}</Text>
            {!!user.phone && <Text style={st.sub}>{user.phone}</Text>}
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={st.name}>Sign in to Onco Life India</Text>
          <Text style={[st.sub, { marginBottom: 14 }]}>Track orders, save addresses and upload prescriptions.</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Sign in" onPress={() => router.push("/login")} style={{ flex: 1 }} />
            <Button title="Create account" variant="outline" onPress={() => router.push("/signup")} style={{ flex: 1 }} />
          </View>
        </Card>
      )}

      {user && (
        <Card style={{ padding: 0 }}>
          <Item icon="receipt-outline" label="My orders" value={orders.length ? String(orders.length) : undefined} href="/orders" />
          <Item icon="document-text-outline" label="My prescriptions" value={prescriptions.length ? String(prescriptions.length) : undefined} href="/upload" />
          <Item icon="location-outline" label="Saved addresses" value={addresses.length ? String(addresses.length) : undefined} href="/addresses" last />
        </Card>
      )}

      <Card style={{ padding: 0 }}>
        <Item icon="logo-whatsapp" label="Chat on WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}`)} />
        <Item icon="call-outline" label="Call us" value="24/7" onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE}`)} />
        <Item icon="help-circle-outline" label="FAQs" onPress={() => Linking.openURL(LINKS.faq)} />
        <Item icon="information-circle-outline" label="About us" onPress={() => Linking.openURL(LINKS.about)} last />
      </Card>

      <Card style={{ padding: 0 }}>
        <Item icon="refresh-outline" label="Refund & returns" onPress={() => Linking.openURL(LINKS.refunds)} />
        <Item icon="shield-outline" label="Privacy policy" onPress={() => Linking.openURL(LINKS.privacy)} />
        <Item icon="document-outline" label="Terms & conditions" onPress={() => Linking.openURL(LINKS.terms)} last />
      </Card>

      {user && (
        <Card style={{ padding: 0 }}>
          <Item
            icon="log-out-outline"
            label="Sign out"
            onPress={() =>
              Alert.alert("Sign out?", "You can sign in again any time.", [
                { text: "Cancel", style: "cancel" },
                { text: "Sign out", style: "destructive", onPress: () => logout() },
              ])
            }
          />
          <Item icon="trash-outline" label="Delete account" danger href="/delete-account" last />
        </Card>
      )}

      <Text style={st.version}>Onco Life India · v{Constants.expoConfig?.version ?? "1.0.0"}</Text>
    </ScrollView>
  );
}

function Item({
  icon,
  label,
  value,
  href,
  onPress,
  last,
  danger,
}: {
  icon: IconName;
  label: string;
  value?: string;
  href?: Href;
  onPress?: () => void;
  last?: boolean;
  danger?: boolean;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={onPress ?? (() => href && router.push(href))}
      style={({ pressed }) => [st.item, !last && st.itemBorder, pressed && { backgroundColor: "#f8faf9" }]}
    >
      <Ionicons name={icon} size={20} color={danger ? C.danger : C.primary} />
      <Text style={[st.itemLabel, danger && { color: C.danger }]}>{label}</Text>
      {value && <Text style={st.itemValue}>{value}</Text>}
      <Ionicons name="chevron-forward" size={16} color={C.textFaint} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  profile: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 22, fontWeight: "900" },
  name: { fontSize: 18, fontWeight: "900", color: C.text },
  sub: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  item: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, height: 54 },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: "#f1f5f4" },
  itemLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: C.text },
  itemValue: { fontSize: 13, color: C.textMuted, fontWeight: "700" },
  version: { textAlign: "center", color: C.textFaint, fontSize: 12, marginTop: 6 },
});

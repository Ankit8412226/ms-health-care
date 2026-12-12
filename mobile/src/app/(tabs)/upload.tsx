import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Badge, Button, Card, Empty, ErrorBox } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { useFocusRefresh } from "@/lib/useFocusRefresh";
import { C, SUPPORT_WHATSAPP } from "@/lib/config";
import { formatDate } from "@/lib/format";
import { pickAndUploadPrescription } from "@/lib/upload";

const STATUS: Record<string, { text: string; tone: "amber" | "green" | "red" }> = {
  "Processing (OCR)": { text: "Under review", tone: "amber" },
  Verified: { text: "Verified", tone: "green" },
  Rejected: { text: "Rejected", tone: "red" },
};

export default function Upload() {
  const router = useRouter();
  const { user, prescriptions, savePrescription, loadPrescriptions } = useApp();
  // Show review status changes made by the pharmacist.
  useFocusRefresh(() => {
    if (user) loadPrescriptions().catch(() => {});
  });
  const [busy, setBusy] = useState<"camera" | "library" | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!user) {
    return (
      <Empty
        icon="document-text-outline"
        title="Upload your prescription"
        text="Sign in to upload a prescription. Our pharmacists check it and help you order the right medicines."
        action={<Button title="Sign in to continue" onPress={() => router.push({ pathname: "/login", params: { next: "/upload" } })} />}
      />
    );
  }

  const upload = async (source: "camera" | "library") => {
    setBusy(source);
    setError("");
    setDone(false);
    try {
      const url = await pickAndUploadPrescription(source, user.token, savePrescription);
      if (url) setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={C.primary}
          onRefresh={async () => {
            setRefreshing(true);
            await loadPrescriptions().catch(() => {});
            setRefreshing(false);
          }}
        />
      }
    >
      <Card>
        <View style={st.head}>
          <View style={st.headIcon}>
            <Ionicons name="document-text" size={26} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.title}>Upload a prescription</Text>
            <Text style={st.sub}>A clear photo with the doctor’s name, date and the medicines. Our pharmacists review it.</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Button title="Take photo" icon="camera-outline" onPress={() => upload("camera")} loading={busy === "camera"} disabled={!!busy} style={{ flex: 1 }} />
          <Button title="Gallery" icon="images-outline" variant="light" onPress={() => upload("library")} loading={busy === "library"} disabled={!!busy} style={{ flex: 1 }} />
        </View>
        {error ? <ErrorBox message={error} /> : null}
        {done && (
          <View style={st.success}>
            <Ionicons name="checkmark-circle" size={20} color={C.primary} />
            <Text style={st.successText}>Uploaded. Our pharmacist will review it. Add your medicines to the cart, or message us on WhatsApp for help.</Text>
          </View>
        )}
      </Card>

      <Card style={{ backgroundColor: C.primarySoft, borderColor: C.primarySoft }}>
        <Text style={{ fontWeight: "800", color: C.primaryDark }}>Not sure what to order?</Text>
        <Text style={{ color: C.primaryDark, fontSize: 13, marginTop: 4, lineHeight: 18 }}>
          Send us your prescription on WhatsApp and we’ll tell you the price and availability.
        </Text>
        <Button title="WhatsApp us" icon="logo-whatsapp" small style={{ alignSelf: "flex-start", marginTop: 10 }} onPress={() => Linking.openURL(`https://wa.me/${SUPPORT_WHATSAPP}`)} />
      </Card>

      <Text style={st.section}>My prescriptions</Text>
      {prescriptions.length === 0 ? (
        <Text style={{ color: C.textMuted }}>No prescriptions uploaded yet.</Text>
      ) : (
        prescriptions.map((rx) => {
          const s = STATUS[rx.status] ?? { text: rx.status, tone: "amber" as const };
          return (
            <Card key={rx.id} style={st.rx}>
              <Image source={rx.url} style={st.rxImg} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={st.rxName} numberOfLines={1}>
                  {rx.name}
                </Text>
                <Text style={st.sub}>{formatDate(rx.createdAt)}</Text>
                <View style={{ marginTop: 6 }}>
                  <Badge text={s.text} tone={s.tone} />
                </View>
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  headIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.primarySoft, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 17, fontWeight: "900", color: C.text },
  sub: { fontSize: 13, color: C.textMuted, marginTop: 3, lineHeight: 18 },
  success: { flexDirection: "row", gap: 8, backgroundColor: C.primarySoft, padding: 12, borderRadius: 12, marginTop: 12 },
  successText: { flex: 1, color: C.primaryDark, fontSize: 13, lineHeight: 18 },
  section: { fontSize: 18, fontWeight: "900", color: C.text, marginTop: 6 },
  rx: { flexDirection: "row", gap: 12, alignItems: "center", padding: 12 },
  rxImg: { width: 64, height: 64, borderRadius: 10, backgroundColor: "#f1f5f4" },
  rxName: { fontSize: 14, fontWeight: "800", color: C.text },
});

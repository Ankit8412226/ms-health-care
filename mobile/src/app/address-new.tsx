import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from "react-native";
import { Button, ErrorBox, Input } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

export default function AddressNew() {
  const router = useRouter();
  const { user, addresses, addAddress } = useApp();
  const [f, setF] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    flat: "",
    area: "",
    city: "",
    pincode: "",
    isDefault: addresses.length === 0,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const save = async () => {
    if (!f.name.trim() || !f.phone.trim() || !f.flat.trim() || !f.area.trim() || !f.city.trim() || !f.pincode.trim()) return setError("Please fill in all the fields.");
    if (!/^\d{6}$/.test(f.pincode.trim())) return setError("Please enter a valid 6-digit pincode.");
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) return setError("Please enter a valid 10-digit mobile number.");
    setBusy(true);
    setError("");
    try {
      await addAddress({ ...f, phone: f.phone.replace(/\D/g, "").slice(-10), pincode: f.pincode.trim() });
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {error ? <ErrorBox message={error} /> : null}
        <Input label="Full name" value={f.name} onChangeText={set("name")} autoComplete="name" />
        <Input label="Mobile number" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" maxLength={13} />
        <Input label="Flat / House no. / Building" value={f.flat} onChangeText={set("flat")} autoComplete="street-address" />
        <Input label="Area / Street / Landmark" value={f.area} onChangeText={set("area")} />
        <Input label="City" value={f.city} onChangeText={set("city")} autoComplete="postal-address-locality" />
        <Input label="Pincode" value={f.pincode} onChangeText={set("pincode")} keyboardType="number-pad" maxLength={6} autoComplete="postal-code" />
        <Pressable onPress={() => setF((p) => ({ ...p, isDefault: !p.isDefault }))} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <Ionicons name={f.isDefault ? "checkbox" : "square-outline"} size={22} color={C.primary} />
          <Text style={{ fontSize: 14, color: C.text }}>Make this my default address</Text>
        </Pressable>
        <Button title="Save address" onPress={save} loading={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

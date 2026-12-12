import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Button, Card, ErrorBox, Input } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

/** In-app account deletion (required by the App Store and Play Store). */
export default function DeleteAccount() {
  const router = useRouter();
  const { user, deleteAccount } = useApp();
  // Accounts created with Google have no password: confirm by typing DELETE.
  const usesPassword = user?.hasPassword !== false;
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const confirm = () => {
    if (usesPassword && !password) return setError("Please enter your password to confirm.");
    if (!usesPassword && password.trim().toUpperCase() !== "DELETE") return setError("Please type DELETE to confirm.");
    Alert.alert("Delete your account?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          setError("");
          try {
            await deleteAccount(usesPassword ? { password } : { confirm: "DELETE" });
            Alert.alert("Account deleted", "Your account has been deleted.");
            router.dismissTo("/");
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={{ fontSize: 16, fontWeight: "900", color: C.text }}>What happens when you delete your account</Text>
          <Text style={{ fontSize: 14, color: C.textMuted, marginTop: 8, lineHeight: 21 }}>
            • Your login, profile and saved addresses are deleted.{"\n"}• You will be signed out on this device.{"\n"}• Records of orders you
            placed, and prescriptions attached to them, are kept as pharmacy records but are no longer linked to a login.
          </Text>
        </Card>
        {error ? <ErrorBox message={error} /> : null}
        {usesPassword ? (
          <Input label="Confirm with your password" value={password} onChangeText={setPassword} secure autoComplete="current-password" />
        ) : (
          <Input label="Type DELETE to confirm" value={password} onChangeText={setPassword} autoCapitalize="characters" autoCorrect={false} placeholder="DELETE" />
        )}
        <Button title="Delete my account" variant="danger" onPress={confirm} loading={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

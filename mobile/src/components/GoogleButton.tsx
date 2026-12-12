import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";
import { getGoogleIdToken, googleSignInAvailable } from "@/lib/googleSignIn";

/** "Continue with Google" with an "or" divider. Renders nothing where unavailable. */
export default function GoogleButton({ onSuccess, onError }: { onSuccess: () => void; onError: (message: string) => void }) {
  const { loginWithGoogle } = useApp();
  const [busy, setBusy] = useState(false);
  if (!googleSignInAvailable) return null;

  const press = async () => {
    setBusy(true);
    onError("");
    try {
      const idToken = await getGoogleIdToken();
      if (!idToken) return;
      await loginWithGoogle(idToken);
      onSuccess();
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <View style={st.divider}>
        <View style={st.line} />
        <Text style={st.or}>OR</Text>
        <View style={st.line} />
      </View>
      <Pressable
        onPress={press}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
        style={({ pressed }) => [st.btn, (pressed || busy) && { opacity: 0.7 }]}
      >
        {busy ? <ActivityIndicator color={C.text} /> : <Ionicons name="logo-google" size={20} color="#DB4437" />}
        <Text style={st.text}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  divider: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 18 },
  line: { flex: 1, height: 1, backgroundColor: C.border },
  or: { fontSize: 12, fontWeight: "700", color: C.textFaint },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: "#fff",
  },
  text: { fontSize: 15, fontWeight: "700", color: C.text },
});

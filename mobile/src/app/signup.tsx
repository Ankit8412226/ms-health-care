import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import GoogleButton from "@/components/GoogleButton";
import { Button, ErrorBox, Input } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C, LINKS } from "@/lib/config";

export default function Signup() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { signup } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password) return setError("Please fill in all the details.");
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10))) return setError("Please enter a valid 10-digit mobile number.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setBusy(true);
    setError("");
    try {
      await signup(name, email, phone.replace(/\D/g, "").slice(-10), password);
      router.back();
      if (next) router.push(next as Href);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
        <Image source={require("@/assets/images/logo.png")} style={st.logo} contentFit="contain" />
        <Text style={st.title}>Create your account</Text>
        <Text style={st.sub}>Order genuine medicines with Cash on Delivery across India.</Text>

        {error ? <ErrorBox message={error} /> : null}

        <Input label="Full name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" placeholder="Your name" />
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" placeholder="you@example.com" />
        <Input label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" placeholder="10-digit mobile number" maxLength={13} />
        <Input label="Password" value={password} onChangeText={setPassword} secure autoComplete="new-password" textContentType="newPassword" placeholder="At least 6 characters" />

        <Button title="Create account" onPress={submit} loading={busy} style={{ marginTop: 6 }} />

        <Text style={st.legal}>
          By creating an account you agree to our{" "}
          <Text style={st.link} onPress={() => Linking.openURL(LINKS.terms)}>
            Terms
          </Text>{" "}
          and{" "}
          <Text style={st.link} onPress={() => Linking.openURL(LINKS.privacy)}>
            Privacy Policy
          </Text>
          .
        </Text>

        <GoogleButton
          onError={setError}
          onSuccess={() => {
            router.back();
            if (next) router.push(next as Href);
          }}
        />

        <View style={st.switch}>
          <Text style={{ color: C.textMuted }}>Already have an account? </Text>
          <Pressable onPress={() => router.replace({ pathname: "/login", params: next ? { next } : {} })} hitSlop={8}>
            <Text style={st.link}>Sign in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 28, paddingBottom: 40 },
  logo: { width: 180, height: 46, alignSelf: "center", marginBottom: 24 },
  title: { fontSize: 24, fontWeight: "900", color: C.text },
  sub: { fontSize: 14, color: C.textMuted, marginTop: 4, marginBottom: 20, lineHeight: 20 },
  legal: { fontSize: 12, color: C.textMuted, textAlign: "center", marginTop: 14, lineHeight: 18 },
  switch: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  link: { color: C.primary, fontWeight: "800" },
});

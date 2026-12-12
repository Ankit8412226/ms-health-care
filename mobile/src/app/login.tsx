import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import GoogleButton from "@/components/GoogleButton";
import { Button, ErrorBox, Input } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

export default function Login() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return setError("Please enter your email and password.");
    setBusy(true);
    setError("");
    try {
      await login(email, password);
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
        <Text style={st.title}>Welcome back</Text>
        <Text style={st.sub}>Sign in to order medicines, upload prescriptions and track orders.</Text>

        {error ? <ErrorBox message={error} /> : null}

        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" placeholder="you@example.com" />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secure
          autoComplete="current-password"
          textContentType="password"
          placeholder="Your password"
          onSubmitEditing={submit}
          returnKeyType="go"
        />
        <Button title="Sign in" onPress={submit} loading={busy} style={{ marginTop: 6 }} />

        <GoogleButton
          onError={setError}
          onSuccess={() => {
            router.back();
            if (next) router.push(next as Href);
          }}
        />

        <View style={st.switch}>
          <Text style={{ color: C.textMuted }}>New to Onco Life India? </Text>
          <Pressable onPress={() => router.replace({ pathname: "/signup", params: next ? { next } : {} })} hitSlop={8}>
            <Text style={st.link}>Create account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 28 },
  logo: { width: 180, height: 46, alignSelf: "center", marginBottom: 24 },
  title: { fontSize: 24, fontWeight: "900", color: C.text },
  sub: { fontSize: 14, color: C.textMuted, marginTop: 4, marginBottom: 20, lineHeight: 20 },
  switch: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
  link: { color: C.primary, fontWeight: "800" },
});

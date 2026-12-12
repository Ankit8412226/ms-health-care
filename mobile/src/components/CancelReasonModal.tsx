import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button, ErrorBox } from "@/components/ui";
import { C } from "@/lib/config";

const OTHER = "Other";

/** Pick-a-reason sheet shown when a customer cancels an order. */
export default function CancelReasonModal({
  visible,
  orderId,
  reasons,
  note,
  question = "Why are you cancelling?",
  onClose,
  onConfirm,
}: {
  visible: boolean;
  orderId: string;
  reasons: string[];
  note?: string;
  question?: string;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}) {
  const [choice, setChoice] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reason = choice === OTHER ? details.trim() : [choice, details.trim()].filter(Boolean).join(" – ");
  const valid = !!choice && (choice !== OTHER || details.trim().length >= 3);

  const close = () => {
    setChoice("");
    setDetails("");
    setError("");
    onClose();
  };

  const submit = async () => {
    if (!valid) return setError(choice === OTHER ? "Please write the reason." : "Please select a reason.");
    setBusy(true);
    setError("");
    try {
      await onConfirm(reason);
      close();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: "#fff" }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={st.row}>
            <Text style={{ fontSize: 20, fontWeight: "900", color: C.text }}>Cancel order</Text>
            <Pressable onPress={close} hitSlop={10} accessibilityLabel="Close">
              <Ionicons name="close" size={26} color={C.textMuted} />
            </Pressable>
          </View>
          <Text style={st.muted}>Order ID: {orderId}</Text>
          <Text style={{ fontWeight: "800", color: C.text, marginBottom: 8 }}>{question} *</Text>
          {[...reasons, OTHER].map((r) => (
            <Pressable
              key={r}
              onPress={() => {
                setChoice(r);
                setError("");
              }}
              style={[st.reason, choice === r && st.reasonOn]}
            >
              <Ionicons name={choice === r ? "radio-button-on" : "radio-button-off"} size={20} color={choice === r ? C.primary : C.textFaint} />
              <Text style={{ fontSize: 14, color: C.text, flex: 1 }}>{r}</Text>
            </Pressable>
          ))}
          <TextInput
            value={details}
            onChangeText={setDetails}
            maxLength={400}
            multiline
            placeholder={choice === OTHER ? "Please write the reason (required)" : "Anything else? (optional)"}
            placeholderTextColor={C.textFaint}
            style={st.textarea}
          />
          {!!note && <Text style={[st.muted, { marginTop: 10 }]}>{note}</Text>}
          {error ? <ErrorBox message={error} /> : null}
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            <Button title="Keep order" variant="outline" onPress={close} style={{ flex: 1 }} />
            <Button title="Cancel order" onPress={submit} loading={busy} disabled={!valid} style={{ flex: 1, backgroundColor: C.danger, borderColor: C.danger }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 4, marginBottom: 14, lineHeight: 18 },
  reason: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 8 },
  reasonOn: { borderColor: C.primary, backgroundColor: C.primarySoft },
  textarea: { borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12, minHeight: 70, fontSize: 14, color: C.text, textAlignVertical: "top", marginTop: 6 },
});

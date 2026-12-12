import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { C } from "@/lib/config";

export default function Stepper({ qty, onChange }: { qty: number; onChange: (n: number) => void }) {
  return (
    <View style={st.stepper}>
      <Pressable onPress={() => onChange(qty - 1)} hitSlop={6} style={st.stepBtn} accessibilityLabel="Decrease quantity">
        <Ionicons name={qty === 1 ? "trash-outline" : "remove"} size={18} color={C.primary} />
      </Pressable>
      <Text style={st.stepQty}>{qty}</Text>
      <Pressable onPress={() => onChange(qty + 1)} hitSlop={6} style={st.stepBtn} accessibilityLabel="Increase quantity">
        <Ionicons name="add" size={18} color={C.primary} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  stepper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: C.border, borderRadius: 10, height: 38 },
  stepBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  stepQty: { minWidth: 22, textAlign: "center", fontWeight: "900", fontSize: 15, color: C.text },
});

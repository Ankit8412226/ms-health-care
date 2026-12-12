import Ionicons from "@expo/vector-icons/Ionicons";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { C } from "@/lib/config";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  style,
  small,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "outline" | "ghost" | "danger" | "light";
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const v = variants[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: v.bg, borderColor: v.border },
        pressed && !off && { opacity: 0.85 },
        off && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={small ? 16 : 18} color={v.fg} />}
          <Text style={[s.btnText, small && { fontSize: 13 }, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const variants = {
  primary: { bg: C.primary, border: C.primary, fg: "#fff" },
  outline: { bg: "#fff", border: C.border, fg: C.text },
  ghost: { bg: "transparent", border: "transparent", fg: C.primary },
  danger: { bg: "#fff", border: "#fecaca", fg: C.danger },
  light: { bg: C.primarySoft, border: C.primarySoft, fg: C.primaryDark },
};

export function Input({
  label,
  error,
  secure,
  style,
  ...props
}: TextInputProps & { label?: string; error?: string; secure?: boolean }) {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={{ marginBottom: 14 }}>
      {label && <Text style={s.label}>{label}</Text>}
      <View style={[s.inputWrap, error && { borderColor: C.danger }]}>
        <TextInput
          placeholderTextColor={C.textFaint}
          secureTextEntry={secure && hidden}
          style={[s.input, style]}
          {...props}
        />
        {secure && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            hitSlop={10}
            style={{ paddingHorizontal: 12 }}
          >
            <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={20} color={C.textMuted} />
          </Pressable>
        )}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Badge({ text, tone = "green" }: { text: string; tone?: "green" | "amber" | "red" | "gray" | "blue" }) {
  const t = {
    green: [C.primarySoft, C.primaryDark],
    amber: [C.amberSoft, C.amber],
    red: [C.dangerSoft, C.danger],
    gray: ["#f1f5f9", C.textMuted],
    blue: ["#eff6ff", C.blue],
  }[tone];
  return (
    <View style={[s.badge, { backgroundColor: t[0] }]}>
      <Text style={[s.badgeText, { color: t[1] }]}>{text}</Text>
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.sectionTitle}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={s.sectionAction}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Empty({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyHalo}>
        <View style={s.emptyIcon}>
          <Ionicons name={icon} size={38} color={C.primary} />
        </View>
      </View>
      <Text style={s.emptyTitle}>{title}</Text>
      {text && <Text style={s.emptyText}>{text}</Text>}
      {action && <View style={{ marginTop: 18, alignSelf: "stretch" }}>{action}</View>}
    </View>
  );
}

export function Row({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <View style={s.row}>
      <Text style={[s.rowLabel, bold && { color: C.text, fontWeight: "800" }]}>{label}</Text>
      <Text style={[s.rowValue, bold && { fontSize: 17, fontWeight: "900" }, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 40 }}>
      <ActivityIndicator size="large" color={C.primary} />
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={s.errorBox}>
      <Ionicons name="alert-circle-outline" size={20} color={C.danger} />
      <Text style={s.errorBoxText}>{message}</Text>
      {onRetry && <Button title="Retry" small variant="outline" onPress={onRetry} />}
    </View>
  );
}

export const s = StyleSheet.create({
  btn: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  btnSmall: { minHeight: 38, borderRadius: 10, paddingHorizontal: 12 },
  btnText: { fontSize: 15, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "700", color: C.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
  },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 14, fontSize: 15, color: C.text },
  error: { color: C.danger, fontSize: 12, marginTop: 5 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: "#eef2f0" },
  badge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: "800" },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: C.text },
  sectionAction: { fontSize: 13, fontWeight: "800", color: C.primary },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, paddingBottom: 60 },
  emptyHalo: { width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(0,135,80,0.06)", alignItems: "center", justifyContent: "center", marginBottom: 18 },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 18, fontWeight: "900", color: C.text, textAlign: "center" },
  emptyText: { fontSize: 14, color: C.textMuted, textAlign: "center", marginTop: 6, lineHeight: 20 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5 },
  rowLabel: { fontSize: 14, color: C.textMuted },
  rowValue: { fontSize: 14, fontWeight: "700", color: C.text },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.dangerSoft,
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
  },
  errorBoxText: { flex: 1, color: C.danger, fontSize: 13 },
});

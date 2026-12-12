import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { ErrorBox, Loading } from "@/components/ui";
import { getCategories } from "@/lib/api";
import { HIDDEN_CATEGORIES, categoryStyle } from "@/lib/categoryStyle";
import { C } from "@/lib/config";
import type { Category } from "@/lib/types";

export default function Categories() {
  const router = useRouter();
  const [cats, setCats] = useState<Category[] | null>(null);
  const [error, setError] = useState("");

  const load = () =>
    getCategories()
      .then((c) => {
        setError("");
        setCats(c.filter((x) => !HIDDEN_CATEGORIES.includes(x.slug)).sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  if (error)
    return (
      <ErrorBox
        message={error}
        onRetry={() => {
          setError("");
          load();
        }}
      />
    );
  if (!cats) return <Loading />;

  return (
    <FlatList
      data={cats}
      keyExtractor={(c) => c._id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      ListHeaderComponent={<Text style={st.intro}>Browse {cats.length} categories of genuine medicines</Text>}
      renderItem={({ item }) => {
        const cs = categoryStyle(item.slug);
        return (
          <Pressable
            onPress={() => router.push({ pathname: "/category/[slug]", params: { slug: item.slug, name: item.name } })}
            style={({ pressed }) => [st.card, pressed && { transform: [{ scale: 0.97 }] }]}
          >
            <View style={[st.icon, { backgroundColor: cs.bg }]}>
              <Ionicons name={cs.icon} size={24} color={cs.color} />
            </View>
            <Text style={st.name} numberOfLines={2}>
              {item.name}
            </Text>
            <Ionicons name="arrow-forward" size={16} color={C.textFaint} style={{ position: "absolute", right: 12, top: 14 }} />
          </Pressable>
        );
      }}
    />
  );
}

const st = StyleSheet.create({
  intro: { fontSize: 13, color: C.textMuted, marginBottom: 2 },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    minHeight: 112,
    borderWidth: 1,
    borderColor: "#edf1ef",
    justifyContent: "space-between",
  },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  name: { fontSize: 14, fontWeight: "800", color: C.text, lineHeight: 18 },
});

import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import ProductGrid from "@/components/ProductGrid";
import { Empty } from "@/components/ui";
import { C } from "@/lib/config";

export default function Search() {
  const { q: initial } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState(initial || "");
  const [query, setQuery] = useState(initial || "");

  // Search as the user types, after a short pause.
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <View style={{ flex: 1 }}>
      <View style={st.bar}>
        <Ionicons name="search" size={20} color={C.textMuted} />
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          placeholder="Medicine, salt or brand name"
          placeholderTextColor={C.textFaint}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          style={st.input}
          onSubmitEditing={() => setQuery(text.trim())}
        />
        {text.length > 0 && (
          <Pressable onPress={() => setText("")} hitSlop={10} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={20} color={C.textFaint} />
          </Pressable>
        )}
      </View>
      {query.length >= 2 ? (
        <ProductGrid params={{ search: query, sort: "popular" }} emptyTitle={`No results for “${query}”`} />
      ) : (
        <Empty icon="search-outline" title="Search medicines" text="Type a brand name (e.g. Erlotero) or a salt (e.g. Imatinib)." />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    margin: 16,
    marginBottom: 0,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: C.border,
  },
  input: { flex: 1, fontSize: 15, color: C.text, height: "100%" },
});

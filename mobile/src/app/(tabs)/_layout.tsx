import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";
import type { IconName } from "@/components/ui";

function icon(name: IconName, active: IconName) {
  return function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Ionicons name={focused ? active : name} size={24} color={(color ?? C.textFaint) as string} />;
  };
}

const tabSt = StyleSheet.create({
  rx: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -18,
    borderWidth: 4,
    borderColor: "#fff",
    shadowColor: C.primary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});

export default function TabLayout() {
  const { cartCount } = useApp();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, Platform.OS === "android" ? 8 : 10);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.textFaint,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700", marginTop: 2 },
        tabBarStyle: {
          height: 58 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
          borderTopColor: "#edf1ef",
          backgroundColor: "#fff",
          elevation: 12,
          shadowColor: "#0f172a",
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
        headerStyle: { backgroundColor: "#fff" },
        headerTitleStyle: { fontWeight: "900", color: C.text },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", headerShown: false, tabBarIcon: icon("home-outline", "home") }} />
      <Tabs.Screen name="categories" options={{ title: "Categories", tabBarIcon: icon("grid-outline", "grid") }} />
      <Tabs.Screen
        name="upload"
        options={{
          title: "Upload Rx",
          headerTitle: "Upload prescription",
          tabBarIcon: ({ focused }) => (
            <View style={[tabSt.rx, focused && { backgroundColor: C.primaryDark }]}>
              <Ionicons name="camera" size={22} color="#fff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: icon("cart-outline", "cart"),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: { backgroundColor: C.primary, fontSize: 10, fontWeight: "800" },
        }}
      />
      <Tabs.Screen name="account" options={{ title: "Account", tabBarIcon: icon("person-outline", "person") }} />
    </Tabs>
  );
}

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppProvider, useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

SplashScreen.preventAutoHideAsync().catch(() => {});

export const unstable_settings = { anchor: "(tabs)" };

function RootStack() {
  const { ready } = useApp();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;

  return (
    <Stack
      screenOptions={{
        headerTransparent: false,
        headerStyle: { backgroundColor: "#fff" },
        headerTintColor: C.text,
        headerTitleStyle: { fontWeight: "800" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: C.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="product/[slug]" options={{ title: "" }} />
      <Stack.Screen name="category/[slug]" options={{ title: "Medicines" }} />
      <Stack.Screen name="search" options={{ title: "Search", animation: "fade" }} />
      <Stack.Screen name="login" options={{ title: "Sign in", presentation: "modal" }} />
      <Stack.Screen name="signup" options={{ title: "Create account", presentation: "modal" }} />
      <Stack.Screen name="checkout" options={{ title: "Checkout" }} />
      <Stack.Screen name="payment" options={{ title: "Secure payment", presentation: "modal", gestureEnabled: false }} />
      <Stack.Screen name="order-success" options={{ title: "Order placed", headerBackVisible: false, gestureEnabled: false }} />
      <Stack.Screen name="orders" options={{ title: "My orders" }} />
      <Stack.Screen name="order/[id]" options={{ title: "Order details" }} />
      <Stack.Screen name="addresses" options={{ title: "Saved addresses" }} />
      <Stack.Screen name="address-new" options={{ title: "Add address", presentation: "modal" }} />
      <Stack.Screen name="delete-account" options={{ title: "Delete account" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <RootStack />
    </AppProvider>
  );
}

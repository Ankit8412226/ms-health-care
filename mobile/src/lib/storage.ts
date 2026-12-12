import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * The signed-in user (with the API token) goes in the device keychain /
 * keystore. SecureStore is not available on web, so the web preview falls
 * back to AsyncStorage (localStorage).
 */
const secure = Platform.OS !== "web";

export async function getSecret(key: string): Promise<string | null> {
  return secure ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key);
}
export async function setSecret(key: string, value: string): Promise<void> {
  return secure ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value);
}
export async function deleteSecret(key: string): Promise<void> {
  return secure ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key);
}

export async function getJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export async function setJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

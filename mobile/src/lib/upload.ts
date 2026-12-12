import { fetch as expoFetch } from "expo/fetch";
import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import type { ImagePickerAsset } from "expo-image-picker";
import { Alert, Linking, Platform } from "react-native";
import { api } from "./api";

const MAX_BYTES = 10 * 1024 * 1024;

type Signature = {
  timestamp: number;
  folder: string;
  public_id?: string;
  tags?: string;
  signature: string;
  apiKey: string;
  uploadUrl: string;
};

/**
 * Upload a picked photo straight to Cloudinary, the same way the website does:
 * the API signs the upload, the bytes go directly to Cloudinary (Vercel caps
 * request bodies at 4.5 MB). Resolves to the permanent https URL.
 */
export async function uploadPrescriptionImage(asset: ImagePickerAsset, token: string): Promise<string> {
  if (asset.fileSize && asset.fileSize > MAX_BYTES) {
    throw new Error(`That photo is ${(asset.fileSize / 1024 / 1024).toFixed(1)} MB. Please use one under 10 MB.`);
  }

  const { data: sig } = await api<{ data: Signature }>("/uploads/signature", {
    method: "POST",
    token,
    body: { type: "prescription" },
  });

  const form = new FormData();
  if (Platform.OS === "web" && (asset as ImagePickerAsset & { file?: Blob }).file) {
    form.append("file", (asset as ImagePickerAsset & { file: Blob }).file);
  } else {
    form.append("file", new File(asset.uri) as unknown as Blob);
  }
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("folder", sig.folder);
  if (sig.public_id) form.append("public_id", sig.public_id);
  if (sig.tags) form.append("tags", sig.tags);

  let body: { secure_url?: string; error?: { message?: string } } | null = null;
  let ok = false;
  try {
    const res = await expoFetch(sig.uploadUrl, { method: "POST", body: form });
    ok = res.ok;
    body = await res.json().catch(() => null);
  } catch {
    throw new Error("Network error while uploading. Please try again.");
  }
  if (!ok || !body?.secure_url) throw new Error(body?.error?.message || "Upload failed. Please try again.");
  return body.secure_url;
}

/**
 * Pick or photograph a prescription and upload it. Returns the saved URL, or
 * null if the user cancelled. Shared with checkout.
 */
export async function pickAndUploadPrescription(
  source: "camera" | "library",
  token: string,
  save: (name: string, url: string) => Promise<unknown>
): Promise<string | null> {
  if (source === "camera") {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Camera permission needed", "Allow camera access in Settings to photograph your prescription.", [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return null;
    }
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.7, allowsEditing: false };
  const result = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (result.canceled || !result.assets?.[0]) return null;
  const url = await uploadPrescriptionImage(result.assets[0], token);
  await save(`Prescription ${new Date().toLocaleDateString("en-IN")}`, url);
  return url;
}

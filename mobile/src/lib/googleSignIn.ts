import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { GOOGLE_WEB_CLIENT_ID } from "./config";

/**
 * Google sign-in is offered on Android only for now. On iPhone, Apple requires
 * "Sign in with Apple" alongside any third-party login (App Review 4.8), so it
 * stays off there until that is added. It also needs a real build: the native
 * module is not in Expo Go.
 */
export const googleSignInAvailable =
  Platform.OS === "android" && !!GOOGLE_WEB_CLIENT_ID && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

let configured = false;

/** Opens Google's account picker. Returns an ID token, or null if the user cancelled. */
export async function getGoogleIdToken(): Promise<string | null> {
  // Loaded lazily so the app still runs where the native module is missing.
  const { GoogleSignin, isCancelledResponse, isErrorWithCode, statusCodes } = await import("@react-native-google-signin/google-signin");
  if (!configured) {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    configured = true;
  }
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Always show the account picker instead of silently reusing the last account.
    await GoogleSignin.signOut().catch(() => {});
    const res = await GoogleSignin.signIn();
    if (isCancelledResponse(res)) return null;
    if (!res.data.idToken) throw new Error("Google did not return a sign-in token. Please try again.");
    return res.data.idToken;
  } catch (e) {
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) return null;
      if (e.code === statusCodes.IN_PROGRESS) return null;
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error("Google Play Services is not available on this phone.");
    }
    throw new Error("Google sign-in failed. Please try again or use email.");
  }
}

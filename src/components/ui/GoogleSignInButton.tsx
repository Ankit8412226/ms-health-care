"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type GoogleId = {
  initialize: (o: { client_id: string; callback: (r: { credential?: string }) => void; ux_mode?: "popup"; context?: string }) => void;
  renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

/**
 * "Continue with Google" using Google Identity Services. Google gives us an ID
 * token, which the backend verifies (POST /auth/google). Renders nothing if
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set.
 */
export default function GoogleSignInButton({
  text = "continue_with",
  onError,
}: {
  text?: "continue_with" | "signup_with" | "signin_with";
  onError: (message: string) => void;
}) {
  const { loginWithGoogle } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(() => typeof window !== "undefined" && !!window.google?.accounts?.id);
  const [busy, setBusy] = useState(false);

  // Keep the latest callbacks without re-rendering Google's button.
  const handlers = useRef({ loginWithGoogle, onError });
  useEffect(() => {
    handlers.current = { loginWithGoogle, onError };
  });

  useEffect(() => {
    const g = window.google?.accounts?.id;
    if (!loaded || !g || !box.current || !CLIENT_ID) return;
    g.initialize({
      client_id: CLIENT_ID,
      ux_mode: "popup",
      callback: async ({ credential }) => {
        if (!credential) return handlers.current.onError("Google sign-in was cancelled.");
        setBusy(true);
        const err = await handlers.current.loginWithGoogle(credential);
        setBusy(false);
        if (err) handlers.current.onError(err);
      },
    });
    g.renderButton(box.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "pill",
      text,
      logo_alignment: "center",
      width: Math.min(box.current.offsetWidth || 320, 400),
    });
  }, [loaded, text]);

  if (!CLIENT_ID) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        or
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setLoaded(true)} />
      <div ref={box} className={`flex justify-center min-h-[44px] ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy} />
    </div>
  );
}

import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

/**
 * Runs `load` every time the screen comes into focus, and then every
 * `everyMs` while it stays focused, so changes made in the website admin
 * panel show up without a manual refresh.
 */
export function useFocusRefresh(load: () => unknown, everyMs?: number) {
  const ref = useRef(load);
  useEffect(() => {
    ref.current = load;
  });
  useFocusEffect(
    useCallback(() => {
      ref.current();
      if (!everyMs) return;
      const t = setInterval(() => ref.current(), everyMs);
      return () => clearInterval(t);
    }, [everyMs])
  );
}

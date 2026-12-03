import { useRef, useSyncExternalStore } from "react";
import { createSetting } from "@/lib/setting";
import { subscribeCompact } from "./useHuBarFit";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect";

export function detectTablet(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    /iPad/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ||
    (/Android/.test(ua) && !/Mobile/.test(ua)) ||
    /Tablet|Silk|Kindle|PlayBook/i.test(ua)
  );
}

export const TABLET_TEST =
  "(function(){var u=navigator.userAgent;return /iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)||(/Android/.test(u)&&!/Mobile/.test(u))||/Tablet|Silk|Kindle|PlayBook/i.test(u)})()";

export const TABLET_WINDOWS_KEY = "tablet-windows";

const tabletWindows = createSetting<boolean>({
  key: TABLET_WINDOWS_KEY,
  event: "tablet-windows-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? null : "0"),
});

export const useTabletWindows = tabletWindows.use;
export const setTabletWindows = tabletWindows.set;

const noSubscribe = () => () => {};
export const useIsTablet = () => useSyncExternalStore(noSubscribe, detectTablet, () => false);

const subscribe = (fn: () => void) => {
  const a = subscribeCompact(fn);
  const b = tabletWindows.subscribe(fn);
  return () => {
    a();
    b();
  };
};

const snapshot = () =>
  detectTablet() ? tabletWindows.get() : !document.documentElement.classList.contains("compact");

export const useWindowed = () => useSyncExternalStore(subscribe, snapshot, () => true);

export const isWindowed = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("windowed");

export function useWindowedClass() {
  const windowed = useWindowed();
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.documentElement.classList.toggle("windowed", windowed);
  }, [windowed]);
}

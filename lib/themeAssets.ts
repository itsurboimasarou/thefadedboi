import { useEffect, useSyncExternalStore } from "react";
import { findTheme } from "./configs/themes.config";
import { preloadCyberScheme } from "@/components/themes/cyber/sound";
import { preloadCyberImages } from "./imagePreload";

const THEME_FONT_URLS: Record<string, string> = {
  bloom:
    "https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Noto+Serif+JP:wght@400;500;600&display=swap",
  elegant:
    "https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;600;700&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap",
  mono: "https://fonts.googleapis.com/css2?family=Handjet:wght@400..700&display=swap",
};

const loaded = new Set<string>();
const inflight = new Map<string, Promise<void>>();
const subs = new Set<() => void>();
let rev = 0;

function bump() {
  rev++;
  for (const fn of subs) fn();
}

function ensureThemeFont(id: string) {
  if (typeof document === "undefined") return;
  const href = THEME_FONT_URLS[id];
  if (!href) return;
  if (document.head.querySelector(`link[data-theme-font="${id}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.themeFont = id;
  document.head.appendChild(link);
}

async function runLoader(id: string): Promise<void> {
  ensureThemeFont(id);
  switch (id) {
    case "space":
      await import("@/components/themes/space/space.css");
      break;
    case "cyber": {
      const [, iconsMod] = await Promise.all([
        import("@/components/themes/cyber/cyber.css"),
        import("@/components/themes/cyber/win7-icons"),
      ]);
      const theme = findTheme("cyber");
      theme.icons = { ...theme.icons, images: iconsMod.win7Icons };
      preloadCyberImages(iconsMod.win7Icons);
      if (typeof window !== "undefined") {
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
          .requestIdleCallback;
        if (typeof ric === "function") ric(() => preloadCyberScheme(), { timeout: 1600 });
        else window.setTimeout(() => preloadCyberScheme(), 600);
      }
      break;
    }
    case "mono":
      await import("@/components/themes/mono/mono.css");
      break;
    case "hollow":
      await import("@/components/themes/hollow/hollow.css");
      break;
    case "elegant":
      await import("@/components/themes/elegant/elegant.css");
      break;
    case "bloom": {
      const [, , iconsMod] = await Promise.all([
        import("allo-font/allo.css"),
        import("@/components/themes/bloom/bloom.css"),
        import("@/components/themes/bloom/icons"),
        import("@fontsource/kaisei-decol/latin.css"),
        import("@fontsource/kaisei-decol/latin-ext.css"),
        import("@fontsource/yomogi/latin.css"),
        import("@fontsource/yomogi/latin-ext.css"),
        import("@fontsource/yomogi/vietnamese.css"),
      ]);
      const theme = findTheme("bloom");
      theme.icons = { ...theme.icons, sprite: iconsMod.bloomIconSprite };
      break;
    }
    case "snowy":
      await Promise.all([
        import("@/components/themes/snowy/snowy.css"),
        import("@/components/themes/snowy/xmas.css"),
      ]);
      break;
    default:
      break;
  }
}

export function loadThemeAssets(id: string): Promise<void> {
  const theme = findTheme(id);
  const key = theme.id;
  if (loaded.has(key)) return Promise.resolve();
  let task = inflight.get(key);
  if (!task) {
    task = runLoader(key)
      .then(() => {
        loaded.add(key);
        bump();
      })
      .finally(() => {
        inflight.delete(key);
      });
    inflight.set(key, task);
  }
  return task;
}

const subscribe = (cb: () => void) => {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
};

export function useThemeAssetsRev(): number {
  return useSyncExternalStore(subscribe, () => rev, () => 0);
}

export function useThemeAssets(id: string) {
  useEffect(() => {
    void loadThemeAssets(id);
  }, [id]);
}

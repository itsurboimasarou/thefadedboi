import type { ThemeIconArt } from "./types";
import { themes } from "./configs/themes.config";
import { detailsAvatar } from "./configs/details.config";
import { isLowRamDevice } from "./lowRam";

const decodedImages = new Map<string, HTMLImageElement>();

export const CYBER_WALLPAPER_DESKTOP = "/themes/cyber/wallpaper.webp";
export const CYBER_WALLPAPER_MOBILE = "/themes/cyber/wallpaper-mobile.webp";

export const CYBER_ESSENTIAL_IMAGES: readonly string[] = [
  "/themes/cyber/orb.png",
  "/themes/cyber/w7-tick.svg",
];

export const CYBER_CHROME_IMAGES: readonly string[] = [
  "/themes/cyber/pfp-normal.png",
  "/themes/cyber/pfp-hover.png",
  "/themes/cyber/frame-glow.png",
  "/themes/cyber/spinner.png",
  "/themes/cyber/showdesktop-normal.png",
  "/themes/cyber/showdesktop-hover.png",
  "/themes/cyber/showdesktop-pressed.png",
  "/themes/cyber/btn-close-hover.png",
  "/themes/cyber/btn-close-active.png",
  "/themes/cyber/btn-close-unfocused.png",
  "/themes/cyber/btn-close-single-hover.png",
  "/themes/cyber/btn-close-single-active.png",
  "/themes/cyber/btn-close-single-unfocused.png",
  "/themes/cyber/btn-min-hover.png",
  "/themes/cyber/btn-min-active.png",
  "/themes/cyber/btn-min-unfocused.png",
  "/themes/cyber/btn-max-hover.png",
  "/themes/cyber/btn-max-active.png",
  "/themes/cyber/btn-max-unfocused.png",
  "/themes/cyber/glyph-close.png",
  "/themes/cyber/glyph-min.png",
  "/themes/cyber/glyph-max.png",
  "/themes/cyber/glyph-restore.png",
];

const CORE_CYBER_ICONS = ["home", "user", "portfolio", "image", "devices", "music", "gear", "wallBrush"];

function runWhenIdle(fn: () => void, timeout = 1200) {
  if (typeof window === "undefined") return;
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
    .requestIdleCallback;
  if (typeof ric === "function") ric(fn, { timeout });
  else window.setTimeout(fn, 250);
}

function isConstrainedNetwork(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g";
}

export function preloadImage(
  url: string,
  priority: "high" | "low" = "low",
  decode = true
): HTMLImageElement | null {
  if (typeof window === "undefined" || !url) return null;
  const existing = decodedImages.get(url);
  if (existing) return existing;
  const img = new Image();
  img.decoding = "async";
  if ("fetchPriority" in img) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
  }
  img.src = url;
  decodedImages.set(url, img);
  if (decode && typeof img.decode === "function") {
    void img.decode().catch(() => {});
  }
  return img;
}

export function preloadImages(urls: Iterable<string>, priority: "high" | "low" = "low", decode = true) {
  for (const url of urls) preloadImage(url, priority, decode);
}

export function preloadCoreImages() {
  if (typeof window === "undefined") return;
  preloadImage("/logo-dark.png", "high");
  preloadImage("/logo-light.png", "high");
  preloadImage(detailsAvatar, "high");
  try {
    const customLogo = localStorage.getItem("logo-custom");
    if (customLogo) preloadImage(`/logos/${customLogo}`, "high");
  } catch {}
}

export function preloadCyberImages(icons?: Record<string, ThemeIconArt>) {
  if (typeof window === "undefined") return;
  const root = document.documentElement.classList;
  const compact = root.contains("compact");
  const windowed = root.contains("windowed");
  const lightLoad = compact || isLowRamDevice() || isConstrainedNetwork();

  preloadImage(compact ? CYBER_WALLPAPER_MOBILE : CYBER_WALLPAPER_DESKTOP, "high", !lightLoad);
  preloadImages(CYBER_ESSENTIAL_IMAGES, "high", !lightLoad);

  if (!compact || windowed) {
    runWhenIdle(() => preloadImages(CYBER_CHROME_IMAGES, "low", !lightLoad), 1500);
  }

  if (!icons) return;

  if (lightLoad) {
    if (isConstrainedNetwork()) return;
    runWhenIdle(() => {
      for (const name of CORE_CYBER_ICONS) {
        const art = icons[name];
        if (!art) continue;
        if (art.large) preloadImage(art.large, "low", false);
        if (art.small) preloadImage(art.small, "low", false);
      }
    }, 1800);
    return;
  }

  runWhenIdle(() => {
    const urls = new Set<string>();
    for (const art of Object.values(icons)) {
      if (art.small) urls.add(art.small);
      if (art.large) urls.add(art.large);
    }
    preloadImages(urls, "low", false);
  }, 1500);
}

const initialLogos: string[] | null =
  typeof __LOGO_FILES__ !== "undefined" && Array.isArray(__LOGO_FILES__) && __LOGO_FILES__.length > 0
    ? __LOGO_FILES__
    : null;

let cachedLogos: string[] | null = initialLogos;
let logosPromise: Promise<string[]> | null = null;
let logosPreloaded = false;

export function peekLogoList(): string[] | null {
  return cachedLogos;
}

export function getLogoList(): Promise<string[]> {
  if (cachedLogos) return Promise.resolve(cachedLogos);
  if (!logosPromise) {
    logosPromise = fetch("/api/logos")
      .then((r) => (r.ok ? (r.json() as Promise<string[]>) : []))
      .then((list) => {
        cachedLogos = Array.isArray(list) ? list : [];
        return cachedLogos;
      })
      .catch(() => {
        logosPromise = null;
        return [];
      });
  }
  return logosPromise;
}

export function preloadLogos(force = false) {
  if (typeof window === "undefined" || logosPreloaded) return;
  if (!force && (isConstrainedNetwork() || isLowRamDevice())) return;
  logosPreloaded = true;
  const warm = (list: string[]) => {
    for (const f of list) preloadImage(`/logos/${f}`, "low");
  };
  if (cachedLogos) warm(cachedLogos);
  else void getLogoList().then(warm);
}

export function preloadThemePreviews(scheme?: "dark" | "light", force = false) {
  if (typeof window === "undefined") return;
  if (!force && (isConstrainedNetwork() || isLowRamDevice())) return;
  const active: "dark" | "light" =
    scheme ?? (document.documentElement.dataset.theme === "light" ? "light" : "dark");
  const urls = new Set<string>();
  for (const th of themes) {
    const s = th.scheme ?? active;
    const u = th.preview?.[s] ?? th.preview?.dark;
    if (u) urls.add(u);
    for (const p of th.palettes ?? []) {
      const ps = p.scheme ?? th.scheme ?? active;
      const pu = p.preview?.[ps] ?? p.preview?.dark;
      if (pu) urls.add(pu);
    }
  }
  preloadImages(urls, "low");
}

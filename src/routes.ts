import { registerRouteResolver, type ResolvedRoute } from "@/lib/router";
import { wellFormedApp } from "@/lib/functions/useServerApps";
import { isLowRamDevice } from "@/lib/lowRam";
import { preloadUiShell } from "@/lib/preload";
import type { DeviceSection, GalleryImage, Project, ScannedGalleryAlbum, ScannedVideoAlbum } from "@/lib/types";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

export interface PortfolioData {
  achievements: GalleryImage[];
  projects: Project[];
}

export interface GalleryData {
  albums: ScannedGalleryAlbum[];
  videoAlbums: ScannedVideoAlbum[];
}

const dataCache = new Map<string, Promise<Record<string, unknown>>>();
const resolvedCache = new Map<string, ResolvedRoute>();
const inflightRoutes = new Map<string, Promise<ResolvedRoute>>();

let cachedPortfolio: PortfolioData | null = null;
let portfolioPromise: Promise<PortfolioData> | null = null;

export const peekPortfolioData = () => cachedPortfolio;

export function loadPortfolioData(): Promise<PortfolioData> {
  if (cachedPortfolio) return Promise.resolve(cachedPortfolio);
  if (!portfolioPromise) {
    portfolioPromise = fetchJson("/api/data/portfolio")
      .then((data) => {
        const result: PortfolioData = {
          achievements: Array.isArray(data.achievements) ? (data.achievements as GalleryImage[]) : [],
          projects: Array.isArray(data.projects) ? (data.projects as Project[]) : [],
        };
        cachedPortfolio = result;
        return result;
      })
      .catch(() => {
        portfolioPromise = null;
        return { achievements: [], projects: [] };
      });
  }
  return portfolioPromise;
}

async function fetchWithRetry(url: string, timeoutMs = 15_000, retries = 1): Promise<Response | null> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        credentials: "same-origin",
        cache: "no-store",
        signal: ac.signal,
      });
      if (res.ok) return res;
      if (attempt < retries && (res.status === 429 || res.status >= 500)) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        continue;
      }
      return null;
    } catch {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        continue;
      }
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

export async function fetchGalleryData(): Promise<GalleryData | null> {
  const res = await fetchWithRetry("/api/data/gallery");
  if (!res) return null;
  try {
    const data = (await res.json()) as { albums?: unknown; videoAlbums?: unknown } | null;
    if (!data || !Array.isArray(data.albums) || !Array.isArray(data.videoAlbums)) return null;
    return {
      albums: data.albums as ScannedGalleryAlbum[],
      videoAlbums: data.videoAlbums as ScannedVideoAlbum[],
    };
  } catch {
    return null;
  }
}

export async function cacheGalleryData(data: GalleryData): Promise<void> {
  const mod = await import("./pages/GalleryPage");
  resolvedCache.set("/gallery", {
    Component: mod.default,
    pageProps: { ...data, loadError: false },
  });
}

/** Fetches devices from site-assets via the server; returns null on network/origin/payload errors. */
export async function fetchDevicesData(): Promise<DeviceSection[] | null> {
  const res = await fetchWithRetry("/api/data/devices");
  if (!res) return null;
  try {
    const data = (await res.json()) as { devices?: unknown } | null;
    if (!data || !Array.isArray(data.devices)) return null;
    return data.devices as DeviceSection[];
  } catch {
    return null;
  }
}

export async function cacheDevicesData(devices: DeviceSection[]): Promise<void> {
  const mod = await import("./pages/DevicesPage");
  resolvedCache.set("/devices", {
    Component: mod.default,
    pageProps: { devices, loadError: false },
  });
}

function cleanPath(asPath: string): string {
  const raw = asPath.split(/[?#]/)[0] || "/";
  return raw.length > 1 ? raw.replace(/\/+$/, "") : "/";
}

function fetchJson(url: string, cacheable = true): Promise<Record<string, unknown>> {
  if (cacheable) {
    const hit = dataCache.get(url);
    if (hit) return hit;
  }
  const req = fetch(url, { credentials: "same-origin" }).then(async (res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  });
  if (cacheable) {
    dataCache.set(url, req);
    req.catch(() => dataCache.delete(url));
  }
  return req;
}

async function loadKnownRoute(path: string): Promise<{ route: ResolvedRoute; cacheable: boolean } | null> {
  if (path === "/") {
    return { route: { Component: HomePage, pageProps: {} }, cacheable: true };
  }
  if (path === "/about" || path === "/contacts") {
    const mod = await import("./pages/AboutPage");
    return { route: { Component: mod.default, pageProps: {} }, cacheable: true };
  }
  if (path === "/portfolio") {
    void loadPortfolioData();
    const mod = await import("./pages/PortfolioPage");
    return { route: { Component: mod.default, pageProps: {} }, cacheable: true };
  }
  if (path === "/devices") {
    const [mod, devices] = await Promise.all([
      import("./pages/DevicesPage"),
      fetchDevicesData(),
    ]);
    return {
      route: {
        Component: mod.default,
        pageProps: devices ? { devices, loadError: false } : { devices: [], loadError: true },
      },
      cacheable: devices !== null && devices.length > 0,
    };
  }
  if (path === "/gallery") {
    const [mod, data] = await Promise.all([
      import("./pages/GalleryPage"),
      fetchGalleryData(),
    ]);
    return {
      route: {
        Component: mod.default,
        pageProps: data ? { ...data, loadError: false } : { albums: [], videoAlbums: [], loadError: true },
      },
      cacheable: data !== null && (data.albums.length > 0 || data.videoAlbums.length > 0),
    };
  }
  return null;
}

function resolveRoute(asPath: string): Promise<ResolvedRoute> {
  const path = cleanPath(asPath);
  const done = resolvedCache.get(path);
  if (done) return Promise.resolve(done);

  const pending = inflightRoutes.get(path);
  if (pending) return pending;

  const task = (async (): Promise<ResolvedRoute> => {
    const known = await loadKnownRoute(path);
    if (known) {
      if (known.cacheable) resolvedCache.set(path, known.route);
      return known.route;
    }

    const slug = path.slice(1);
    if (slug && !slug.includes("/")) {
      const res = await fetchJson(`/api/apps?slug=${encodeURIComponent(slug)}`, false).catch(() => ({
        app: null,
        apps: [],
      }));
      const app = wellFormedApp(res.app);
      const serverApps = Array.isArray(res.apps) ? res.apps : [];
      if (app) {
        const mod = await import("./pages/ServerAppPage");
        return { Component: mod.default, pageProps: { app, serverApps } };
      }
    }

    return { Component: NotFoundPage, pageProps: {} };
  })().finally(() => {
    inflightRoutes.delete(path);
  });

  inflightRoutes.set(path, task);
  return task;
}

function peekRoute(asPath: string): ResolvedRoute | null {
  const path = cleanPath(asPath);
  if (path === "/") return { Component: HomePage, pageProps: {} };
  return resolvedCache.get(path) ?? null;
}

function prefetchPath(asPath: string): void {
  const path = cleanPath(asPath);
  if (path === "/" || resolvedCache.has(path) || inflightRoutes.has(path)) return;
  if (path === "/about" || path === "/contacts" || path === "/portfolio" || path === "/devices" || path === "/gallery") {
    void resolveRoute(path).catch(() => {});
  }
}

export function setupRoutes() {
  resolvedCache.set("/", { Component: HomePage, pageProps: {} });
  registerRouteResolver(resolveRoute, {
    peek: peekRoute,
    prefetch: prefetchPath,
  });
}

export function scheduleIdlePrefetch() {
  if (typeof window === "undefined") return;
  if (isLowRamDevice()) return;
  if (document.documentElement.classList.contains("lite-mode")) return;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return;

  const warm = () => {
    preloadUiShell();
    for (const route of ["/about", "/devices", "/portfolio", "/gallery"]) {
      prefetchPath(route);
    }
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(warm, { timeout: 600 });
  } else {
    setTimeout(warm, 250);
  }
}

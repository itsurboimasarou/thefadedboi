import { registerRouteResolver, type ResolvedRoute } from "@/lib/router";
import type { ServerApp } from "@/lib/functions/useServerApps";
import { isLowRamDevice } from "@/lib/lowRam";
import { preloadUiShell } from "@/lib/preload";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

const dataCache = new Map<string, Promise<Record<string, unknown>>>();
const resolvedCache = new Map<string, ResolvedRoute>();
const inflightRoutes = new Map<string, Promise<ResolvedRoute>>();

const hasPhotograph = process.env.PHOTOGRAPH === "on";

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

async function loadKnownRoute(path: string): Promise<ResolvedRoute | null> {
  if (path === "/") {
    return { Component: HomePage, pageProps: {} };
  }
  if (path === "/about" || path === "/contacts") {
    const mod = await import("./pages/AboutPage");
    return { Component: mod.default, pageProps: {} };
  }
  if (path === "/portfolio") {
    const [mod, data] = await Promise.all([
      import("./pages/PortfolioPage"),
      fetchJson("/api/data/portfolio"),
    ]);
    return { Component: mod.default, pageProps: data };
  }
  if (path === "/devices") {
    const [mod, data] = await Promise.all([
      import("./pages/DevicesPage"),
      fetchJson("/api/data/devices"),
    ]);
    return { Component: mod.default, pageProps: data };
  }
  if (path === "/gallery") {
    const [mod, data] = await Promise.all([
      import("./pages/GalleryPage"),
      fetchJson("/api/data/gallery"),
    ]);
    return { Component: mod.default, pageProps: data };
  }
  if (path === "/photograph" && hasPhotograph) {
    const mod = await import("./pages/PhotographPage");
    return { Component: mod.default, pageProps: {} };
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
      resolvedCache.set(path, known);
      return known;
    }

    const slug = path.slice(1);
    if (slug && !slug.includes("/")) {
      const res = await fetchJson(`/api/data/server-apps?slug=${encodeURIComponent(slug)}`, false).catch(() => ({
        app: null,
        apps: [],
      }));
      const app = res.app as ServerApp | null;
      const serverApps = (res.apps as ServerApp[] | undefined) ?? [];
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
  if (path === "/about" || path === "/contacts" || path === "/portfolio" || path === "/devices" || path === "/gallery" || (path === "/photograph" && hasPhotograph)) {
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

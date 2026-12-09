import { registerRouteResolver, type RoutePage } from "@/lib/router";
import type { ServerApp } from "@/lib/functions/useServerApps";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

const dataCache = new Map<string, Promise<Record<string, unknown>>>();

async function fetchJson(url: string, cacheable = true): Promise<Record<string, unknown>> {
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

const hasPhotograph = process.env.PHOTOGRAPH === "on";

export function setupRoutes() {
  registerRouteResolver(async (asPath): Promise<{ Component: RoutePage; pageProps: Record<string, unknown> }> => {
    const raw = asPath.split(/[?#]/)[0] || "/";
    const path = raw.length > 1 ? raw.replace(/\/+$/, "") : "/";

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
  });
}

import { useSyncExternalStore, type ComponentType } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RoutePage = ComponentType<any>;

export interface ResolvedRoute {
  Component: RoutePage;
  pageProps: Record<string, unknown>;
}

export interface RouteMatch extends ResolvedRoute {
  pathname: string;
  asPath: string;
}

type EventName = "routeChangeStart" | "routeChangeComplete" | "routeChangeError";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listener = (...args: any[]) => void;

type Resolver = (asPath: string) => Promise<ResolvedRoute>;
type PeekResolver = (asPath: string) => ResolvedRoute | null;
type Prefetcher = (asPath: string) => void;

const listeners: Record<EventName, Set<Listener>> = {
  routeChangeStart: new Set(),
  routeChangeComplete: new Set(),
  routeChangeError: new Set(),
};

const subs = new Set<() => void>();
let resolver: Resolver | null = null;
let peeker: PeekResolver | null = null;
let prefetcher: Prefetcher | null = null;
let navSeq = 0;

function normalizePath(url: string): string {
  const pathOnly = url.split(/[?#]/)[0] || "/";
  return pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") : "/";
}

const EmptyPage: RoutePage = () => null;

const APP_STATE_KEY = "appRoute";
const CONTAINER_URL = "/";

function readStateRoute(): string {
  if (typeof window === "undefined") return CONTAINER_URL;
  const st = window.history.state as Record<string, unknown> | null;
  if (st && typeof st[APP_STATE_KEY] === "string" && st[APP_STATE_KEY]) {
    return st[APP_STATE_KEY];
  }
  return CONTAINER_URL;
}

function initialTarget(): string {
  if (typeof window === "undefined") return CONTAINER_URL;
  const loc = window.location.pathname + window.location.search + window.location.hash;
  if (loc && loc !== CONTAINER_URL) return loc;
  return readStateRoute();
}

let current: RouteMatch = {
  pathname: normalizePath(initialTarget()),
  asPath: initialTarget(),
  Component: EmptyPage,
  pageProps: {},
};

function emit(name: EventName, ...args: unknown[]) {
  for (const fn of listeners[name]) {
    try {
      fn(...args);
    } catch {}
  }
}

function notify() {
  for (const fn of subs) fn();
}

export function registerRouteResolver(
  fn: Resolver,
  opts?: { peek?: PeekResolver; prefetch?: Prefetcher }
) {
  resolver = fn;
  peeker = opts?.peek ?? null;
  prefetcher = opts?.prefetch ?? null;
}

export function prefetchRoute(url: string): void {
  if (!prefetcher || !url) return;
  const target = url.startsWith("/") ? url : `/${url}`;
  prefetcher(target);
}

export function peekResolvedRoute(url: string): ResolvedRoute | null {
  if (!peeker || !url) return null;
  const target = url.startsWith("/") ? url : `/${url}`;
  return peeker(target);
}

function commitRoute(target: string, path: string, loaded: ResolvedRoute, mode: "push" | "replace" | "pop") {
  if (typeof window !== "undefined" && mode !== "pop") {
    const prev =
      window.history.state && typeof window.history.state === "object"
        ? (window.history.state as Record<string, unknown>)
        : {};
    const urlDirty =
      window.location.pathname !== CONTAINER_URL || !!window.location.search || !!window.location.hash;
    if (prev[APP_STATE_KEY] !== target || urlDirty) {
      const nextState = { ...prev, [APP_STATE_KEY]: target };
      try {
        if (mode === "push") window.history.pushState(nextState, "", CONTAINER_URL);
        else window.history.replaceState(nextState, "", CONTAINER_URL);
      } catch {}
    }
  }
  current = {
    pathname: path,
    asPath: target,
    Component: loaded.Component,
    pageProps: loaded.pageProps,
  };
  notify();
  emit("routeChangeComplete", target);
}

async function transition(url: string, mode: "push" | "replace" | "pop"): Promise<boolean> {
  const target = url.startsWith("/") ? url : `/${url}`;
  const path = normalizePath(target);
  const seq = ++navSeq;
  emit("routeChangeStart", target);

  const cached = peeker?.(target);
  if (cached) {
    commitRoute(target, path, cached, mode);
    return true;
  }

  try {
    if (!resolver) throw new Error("Route resolver not registered");
    const loaded = await resolver(target);
    if (seq !== navSeq) {
      emit("routeChangeError", { cancelled: true }, target);
      return false;
    }
    commitRoute(target, path, loaded, mode);
    return true;
  } catch (err) {
    if (seq === navSeq) emit("routeChangeError", err, target);
    throw err;
  }
}

export function initRouter(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(true);
  return transition(initialTarget(), "replace").catch(() => false);
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    void transition(readStateRoute(), "pop").catch(() => {});
  });
}

const eventsApi = {
  on(name: EventName, fn: Listener) {
    listeners[name].add(fn);
  },
  off(name: EventName, fn: Listener) {
    listeners[name].delete(fn);
  },
};

const routerSingleton = {
  get pathname() {
    return current.pathname;
  },
  get asPath() {
    return current.asPath;
  },
  push: (url: string, _as?: string, _opts?: { scroll?: boolean }) => transition(url, "push"),
  replace: (url: string, _as?: string, _opts?: { scroll?: boolean }) => transition(url, "replace"),
  prefetch: prefetchRoute,
  events: eventsApi,
};

function subscribe(cb: () => void) {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}

export function useRouteMatch(): RouteMatch {
  return useSyncExternalStore(subscribe, () => current, () => current);
}

export function useRouter() {
  const match = useRouteMatch();
  return {
    pathname: match.pathname,
    asPath: match.asPath,
    push: routerSingleton.push,
    replace: routerSingleton.replace,
    prefetch: prefetchRoute,
    events: eventsApi,
  };
}

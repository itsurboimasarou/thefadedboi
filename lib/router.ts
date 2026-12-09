import { useSyncExternalStore, type ComponentType } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RoutePage = ComponentType<any>;

export interface RouteMatch {
  pathname: string;
  asPath: string;
  Component: RoutePage;
  pageProps: Record<string, unknown>;
}

type EventName = "routeChangeStart" | "routeChangeComplete" | "routeChangeError";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listener = (...args: any[]) => void;

type Resolver = (asPath: string) => Promise<{ Component: RoutePage; pageProps: Record<string, unknown> }>;

const listeners: Record<EventName, Set<Listener>> = {
  routeChangeStart: new Set(),
  routeChangeComplete: new Set(),
  routeChangeError: new Set(),
};

const subs = new Set<() => void>();
let resolver: Resolver | null = null;
let navSeq = 0;

function normalizePath(url: string): string {
  const pathOnly = url.split(/[?#]/)[0] || "/";
  return pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") : "/";
}

const EmptyPage: RoutePage = () => null;

let current: RouteMatch = {
  pathname: typeof window !== "undefined" ? normalizePath(window.location.pathname) : "/",
  asPath: typeof window !== "undefined" ? window.location.pathname + window.location.search + window.location.hash : "/",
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

export function registerRouteResolver(fn: Resolver) {
  resolver = fn;
}

async function transition(url: string, mode: "push" | "replace" | "pop"): Promise<boolean> {
  const target = url.startsWith("/") ? url : `/${url}`;
  const path = normalizePath(target);
  const seq = ++navSeq;
  emit("routeChangeStart", target);

  try {
    if (!resolver) throw new Error("Route resolver not registered");
    const loaded = await resolver(target);
    if (seq !== navSeq) {
      emit("routeChangeError", { cancelled: true }, target);
      return false;
    }
    if (typeof window !== "undefined" && mode !== "pop") {
      const cur = window.location.pathname + window.location.search + window.location.hash;
      if (cur !== target) {
        if (mode === "push") window.history.pushState(window.history.state, "", target);
        else window.history.replaceState(window.history.state, "", target);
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
    return true;
  } catch (err) {
    if (seq === navSeq) emit("routeChangeError", err, target);
    throw err;
  }
}

export function initRouter(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(true);
  const initial = window.location.pathname + window.location.search + window.location.hash;
  return transition(initial || "/", "pop").catch(() => false);
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    const next = window.location.pathname + window.location.search + window.location.hash;
    void transition(next || "/", "pop").catch(() => {});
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
    events: eventsApi,
  };
}

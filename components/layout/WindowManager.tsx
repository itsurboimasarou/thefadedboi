import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { peekResolvedRoute, useRouter } from "@/lib/router";
import { findApp } from "@/lib/configs/nav.config";
import { ServerAppsCtx, useServedApps, useServerAppList, type ServerApp } from "@/lib/functions/useServerApps";
import { isWindowed, useWindowed, useWindowedClass } from "@/lib/functions/useWindowed";
import { useLiteMode } from "@/components/controls/LiteMode";
import { isLowRamDevice } from "@/lib/lowRam";
import { calmMotion, prepareLaunch } from "@/lib/functions/morph";
import AppWindow from "./AppWindow";

type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = ComponentType<any>;

export interface AppWin {
  href: string;
  z: number;
  Component?: Page;
  pageProps?: Record<string, unknown>;
  minimized: boolean;
  closing: boolean;
  failed: boolean;
  offset: Point;
  rect: Rect | null;
  launchFrom: Point | null;
  shown: boolean;
}

export interface WindowSlot extends AppWin {
  focused: boolean;
}

interface LaunchOptions {
  from?: Element | null;
  toggle?: boolean;
}

interface WindowsApi {
  wins: AppWin[];
  focused: string | null;
  isOpen: (href: string) => boolean;
  launch: (href: string, opts?: LaunchOptions) => void;
  focus: (href: string | null) => void;
  minimize: (href: string) => void;
  close: (href: string) => void;
  closeAll: () => void;
  place: (href: string, rect: Rect) => void;
  showDesktop: (toggle?: boolean) => void;
  desktopShown: boolean;
  markShown: (href: string) => void;
  retry: (href: string) => void;
}

export const HOME = "/";
export const CLOSE_MS = 600;
const CASCADE = { x: 30, y: 26, steps: 6 };

export const appRectKey = (href: string) => `app-rect:${href}`;

function readRect(href: string): Rect | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(appRectKey(href));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Rect>;
    if (
      typeof p.x === "number" && Number.isFinite(p.x) &&
      typeof p.y === "number" && Number.isFinite(p.y) &&
      typeof p.w === "number" && Number.isFinite(p.w) && p.w > 0 &&
      typeof p.h === "number" && Number.isFinite(p.h) && p.h > 0
    ) {
      return { x: Math.round(p.x), y: Math.round(p.y), w: Math.round(p.w), h: Math.round(p.h) };
    }
  } catch {}
  return null;
}

function saveRect(href: string, rect: Rect) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(appRectKey(href), JSON.stringify(rect));
  } catch {}
}

/** A windowed app: a nav app, or a server app the back-end handed this page (useServerApps). */
const isAppIn = (path: string, served: readonly ServerApp[]) => path !== HOME && (!!findApp(path) || served.some((a) => a.href === path));

const centre = (el?: Element | null): Point | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

const isFullScreen = () => !isWindowed();

const blank = (href: string, z: number, extra: Partial<AppWin> = {}): AppWin => ({
  href,
  z,
  minimized: false,
  closing: false,
  failed: false,
  offset: { x: 0, y: 0 },
  rect: null,
  launchFrom: null,
  shown: false,
  ...extra,
});

function normalizeZ(ws: AppWin[]): AppWin[] {
  const order = [...ws].sort((a, b) => a.z - b.z);
  const rank = new Map(order.map((w, i) => [w.href, i + 1]));
  return ws.map((w) => {
    const r = rank.get(w.href) ?? 1;
    return w.z === r ? w : { ...w, z: r };
  });
}

function syncUrl(href: string) {
  if (typeof window === "undefined") return;
  const prev =
    window.history.state && typeof window.history.state === "object"
      ? (window.history.state as Record<string, unknown>)
      : {};
  if (
    window.location.pathname === HOME &&
    !window.location.search &&
    !window.location.hash &&
    prev.appRoute === href
  ) {
    return;
  }
  try {
    window.history.replaceState({ ...prev, appRoute: href }, "", HOME);
  } catch {}
}

const WindowsCtx = createContext<WindowsApi | null>(null);
const SlotCtx = createContext<WindowSlot | null>(null);
const LayerCtx = createContext<{ list: AppWin[]; current: string; Component: Page; pageProps: Record<string, unknown> } | null>(null);

export function useWindows(): WindowsApi {
  const wm = useContext(WindowsCtx);
  if (!wm) throw new Error("useWindows outside <WindowManager>");
  return wm;
}

export function useWindowSlot(): WindowSlot | null {
  return useContext(SlotCtx);
}

export function useActiveApp(): string {
  return useWindows().focused ?? HOME;
}

export default function WindowManager({
  Component,
  pageProps,
  children,
}: {
  Component: Page;
  pageProps: Record<string, unknown>;
  children: ReactNode;
}) {
  const router = useRouter();
  // A window per URL: dynamic routes (pages/[app].tsx hosts every server app) use the real path, not "/[app]".
  const current = router.pathname.includes("[") ? router.asPath.split(/[?#]/)[0] : router.pathname;
  useWindowedClass();
  const served = useServerAppList(pageProps.serverApps);
  const isApp = useCallback((path: string) => isAppIn(path, served), [served]);
  const zCounter = useRef(1);
  const nextZ = () => ++zCounter.current;
  const [wins, setWins] = useState<AppWin[]>([]);
  const [focused, setFocused] = useState<string | null>(isApp(current) ? current : null);

  const winsRef = useRef(wins);
  winsRef.current = wins;
  const focusedRef = useRef(focused);
  focusedRef.current = focused;
  const currentRef = useRef(current);
  currentRef.current = current;
  const inFlight = useRef<string | null>(null);
  const closed = useRef(new Set<string>());
  const stash = useRef<{ hrefs: string[]; focused: string | null } | null>(null);
  const [stashed, setStashed] = useState(false);
  const dropStash = () => {
    stash.current = null;
    setStashed(false);
  };

  const go = useCallback(
    (href: string, push = false) => {
      if (inFlight.current === href) return;
      if (!inFlight.current && currentRef.current === href) {
        syncUrl(href);
        return;
      }
      const nav = push ? router.push : router.replace;
      nav(href, undefined, { scroll: false }).catch(() => {});
    },
    [router]
  );

  useEffect(() => {
    const start = (url: string) => (inFlight.current = url.split(/[?#]/)[0] || HOME);
    const done = () => (inFlight.current = null);
    const failed = (err: { cancelled?: boolean }, url: string) => {
      inFlight.current = null;
      if (err?.cancelled) return;
      const href = url.split(/[?#]/)[0];
      setWins((ws) => ws.map((w) => (w.href === href && !w.Component ? { ...w, failed: true } : w)));
    };
    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", done);
    router.events.on("routeChangeError", failed);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", done);
      router.events.off("routeChangeError", failed);
    };
  }, [router.events]);

  useEffect(() => {
    for (const href of closed.current) if (href !== current) closed.current.delete(href);
    if (!isApp(current)) {
      if (!inFlight.current || inFlight.current === current) setFocused(null);
      return;
    }
    if (closed.current.has(current)) return;
    setWins((ws) => {
      const at = ws.findIndex((w) => w.href === current);
      if (at < 0) return normalizeZ([...ws, blank(current, nextZ(), { Component, pageProps, rect: readRect(current) })]);
      const win = ws[at];
      const next = { ...win, Component, pageProps, failed: false, closing: false };
      return ws.map((w, i) => (i === at ? next : w));
    });
    if (!inFlight.current || inFlight.current === current) {
      const existing = winsRef.current.find((w) => w.href === current);
      if (!existing || !existing.minimized) setFocused(current);
    }
  }, [current, Component, pageProps, isApp]);

  const raise = (href: string, patch: Partial<AppWin> = {}) =>
    setWins((ws) => {
      const at = ws.findIndex((w) => w.href === href);
      if (at < 0) return ws;
      const z = nextZ();
      return normalizeZ(ws.map((w, i) => (i === at ? { ...w, ...patch, z } : w)));
    });

  const nextFocus = (leaving: string): string | null => {
    if (isFullScreen()) return null;
    let top: AppWin | null = null;
    for (const w of winsRef.current) {
      if (w.href !== leaving && !w.minimized && !w.closing && (!top || w.z > top.z)) top = w;
    }
    return top ? top.href : null;
  };

  const syncOrLoad = useCallback(
    (href: string | null) => {
      if (!href || href === HOME) {
        syncUrl(HOME);
        return;
      }
      const win = winsRef.current.find((w) => w.href === href);
      if (win?.Component) syncUrl(href);
      else go(href, true);
    },
    [go]
  );

  const focus = useCallback(
    (href: string | null) => {
      if (href === null) {
        setFocused(null);
        syncUrl(HOME);
        return;
      }
      const win = winsRef.current.find((w) => w.href === href);
      if (!win || win.closing) return;
      if (win.minimized) dropStash();
      if (focusedRef.current !== href || win.minimized) raise(href, { minimized: false });
      setFocused(href);
      syncOrLoad(href);
    },
    [syncOrLoad]
  );

  const minimize = useCallback(
    (href: string) => {
      setWins((ws) => ws.map((w) => (w.href === href ? { ...w, minimized: true } : w)));
      if (focusedRef.current !== href) return;
      const next = nextFocus(href);
      setFocused(next);
      syncOrLoad(next);
    },
    [syncOrLoad]
  );

  const close = useCallback(
    (href: string) => {
      const instant = calmMotion();
      setWins((ws) => (instant ? ws.filter((w) => w.href !== href) : ws.map((w) => (w.href === href ? { ...w, closing: true } : w))));
      dropStash();
      if (focusedRef.current === href) {
        const next = nextFocus(href);
        setFocused(next);
        syncOrLoad(next);
      }
      closed.current.add(href);
      if (!instant) setTimeout(() => setWins((ws) => ws.filter((w) => w.href !== href)), CLOSE_MS);
    },
    [syncOrLoad]
  );

  const closeAll = useCallback(() => {
    const alive = winsRef.current.filter((w) => !w.closing).map((w) => w.href);
    if (!alive.length) return;
    const instant = calmMotion();
    dropStash();
    setWins((ws) => (instant ? ws.filter((w) => !alive.includes(w.href)) : ws.map((w) => ({ ...w, closing: true }))));
    setFocused(null);
    syncUrl(HOME);
    for (const href of alive) closed.current.add(href);
    if (!instant) setTimeout(() => setWins((ws) => ws.filter((w) => !alive.includes(w.href))), CLOSE_MS);
  }, []);

  const launch = useCallback(
    (href: string, opts: LaunchOptions = {}) => {
      const from = centre(opts.from);
      if (href === HOME) {
        showDesktopRef.current(false);
        return;
      }
      prepareLaunch(href, opts.from);
      dropStash();
      const win = winsRef.current.find((w) => w.href === href && !w.closing);
      if (!win) {
        closed.current.delete(href);
        const open = winsRef.current.filter((w) => !w.minimized && !w.closing).length;
        const step = Math.min(open, CASCADE.steps);
        const z = nextZ();
        const ready = peekResolvedRoute(href);
        setWins((ws) =>
          normalizeZ([
            ...ws.filter((w) => w.href !== href),
            blank(href, z, {
              ...(ready ? { Component: ready.Component, pageProps: ready.pageProps } : {}),
              launchFrom: from,
              rect: readRect(href),
              offset: { x: step * CASCADE.x, y: step * CASCADE.y },
            }),
          ])
        );
        setFocused(href);
        go(href, true);
        return;
      }
      if (focusedRef.current === href && !win.minimized) {
        if (opts.toggle) minimize(href);
        return;
      }
      raise(href, { minimized: false, launchFrom: win.minimized ? from : null });
      setFocused(href);
      syncOrLoad(href);
    },
    [go, minimize, syncOrLoad]
  );

  const showDesktop = useCallback(
    (toggle = true) => {
      const visible = winsRef.current.filter((w) => !w.minimized && !w.closing);
      if (visible.length) {
        stash.current = { hrefs: visible.map((w) => w.href), focused: focusedRef.current };
        setStashed(true);
        setWins((ws) => ws.map((w) => (w.closing ? w : { ...w, minimized: true })));
        setFocused(null);
        syncUrl(HOME);
        return;
      }
      const s = stash.current;
      dropStash();
      if (!toggle || !s) {
        setFocused(null);
        syncUrl(HOME);
        return;
      }
      const back = s.hrefs.filter((h) => winsRef.current.some((w) => w.href === h && !w.closing));
      if (!back.length) return;
      for (const href of back) prepareLaunch(href, document.querySelector(`.desktop-icon[data-app="${href}"]`));
      const next = s.focused && back.includes(s.focused) ? s.focused : back[back.length - 1];
      const topZ = nextZ();
      setWins((ws) =>
        ws.map((w) =>
          back.includes(w.href) ? { ...w, minimized: false, z: w.href === next ? topZ : w.z } : w
        )
      );
      setFocused(next);
      syncOrLoad(next);
    },
    [syncOrLoad]
  );
  const showDesktopRef = useRef(showDesktop);
  showDesktopRef.current = showDesktop;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === "KeyD") {
        e.preventDefault();
        showDesktopRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const place = useCallback((href: string, rect: Rect) => {
    saveRect(href, rect);
    setWins((ws) => ws.map((w) => (w.href === href ? { ...w, rect } : w)));
  }, []);

  const markShown = useCallback((href: string) => {
    setWins((ws) => ws.map((w) => (w.href === href && (!w.shown || w.launchFrom) ? { ...w, shown: true, launchFrom: null } : w)));
  }, []);

  const retry = useCallback(
    (href: string) => {
      setWins((ws) => ws.map((w) => (w.href === href ? { ...w, failed: false } : w)));
      router.push(href, undefined, { scroll: false }).catch(() => {});
    },
    [router]
  );

  const list = useMemo(() => {
    const routed = isApp(current) && !closed.current.has(current);
    let ws = wins.map((w) => (routed && w.href === current ? { ...w, Component, pageProps } : w));
    if (routed && !ws.some((w) => w.href === current)) ws = [...ws, blank(current, 1, { Component, pageProps })];
    return ws;
  }, [wins, current, Component, pageProps, isApp]);

  const isOpen = useCallback((href: string) => list.some((w) => w.href === href && !w.closing), [list]);

  const api = useMemo<WindowsApi>(
    () => ({
      wins: list,
      focused,
      isOpen,
      launch,
      focus,
      minimize,
      close,
      closeAll,
      place,
      markShown,
      retry,
      showDesktop,
      desktopShown: stashed && !list.some((w) => !w.minimized && !w.closing),
    }),
    [list, focused, isOpen, launch, focus, minimize, close, closeAll, place, markShown, retry, showDesktop, stashed]
  );

  const layer = useMemo(() => ({ list, current, Component, pageProps }), [list, current, Component, pageProps]);

  return (
    <WindowsCtx.Provider value={api}>
      <ServerAppsCtx.Provider value={served}>
        <LayerCtx.Provider value={layer}>{children}</LayerCtx.Provider>
      </ServerAppsCtx.Provider>
    </WindowsCtx.Provider>
  );
}

export function WindowLayer() {
  const layer = useContext(LayerCtx);
  const { focused } = useWindows();
  const served = useServedApps();
  const windowed = useWindowed();
  const lite = useLiteMode();
  const pruneHidden = !windowed && (isLowRamDevice() || lite);

  const scrollMemo = useRef(new Map<string, number>());
  const prevFocused = useRef<string | null>(null);

  useEffect(() => {
    const prev = prevFocused.current;
    prevFocused.current = focused;
    if (!pruneHidden) return;
    if (prev && prev !== focused) {
      const el = document.querySelector<HTMLElement>(`.app-window[data-app="${CSS.escape(prev)}"] > .app-body`);
      const y = el && el.scrollTop > 0 ? el.scrollTop : window.scrollY;
      scrollMemo.current.set(prev, y);
    }
    if (focused) {
      const saved = scrollMemo.current.get(focused);
      if (saved !== undefined && saved > 0) {
        requestAnimationFrame(() => {
          const el = document.querySelector<HTMLElement>(`.app-window[data-app="${CSS.escape(focused)}"] > .app-body`);
          if (el && el.scrollHeight > el.clientHeight + 1) el.scrollTop = saved;
          else window.scrollTo(0, saved);
        });
      }
    }
  }, [focused, pruneHidden]);

  if (!layer) return null;
  const { list, current, Component, pageProps } = layer;
  const visibleList = pruneHidden ? list.filter((w) => w.href === focused || w.closing) : list;

  return (
    <>
      {!isAppIn(current, served) && <Component {...pageProps} />}
      {visibleList.map((w) => (
        <SlotCtx.Provider key={w.href} value={{ ...w, focused: focused === w.href }}>
          {w.Component ? <PageHost Component={w.Component} pageProps={w.pageProps} /> : <AppWindow app={w.href} pending />}
        </SlotCtx.Provider>
      ))}
    </>
  );
}

const PageHost = memo(function PageHost({ Component, pageProps }: { Component: Page; pageProps?: Record<string, unknown> }) {
  return <Component {...pageProps} />;
});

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
import { useRouter } from "next/router";
import { findApp } from "@/lib/configs/nav.config";
import { isWindowed, useWindowedClass } from "@/lib/functions/useWindowed";
import { prepareLaunch } from "@/lib/functions/morph";
import AppWindow from "./AppWindow";

type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = ComponentType<any>;

export interface AppWin {
  href: string;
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
  z: number;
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
  place: (href: string, rect: Rect) => void;
  showDesktop: (toggle?: boolean) => void;
  desktopShown: boolean;
  markShown: (href: string) => void;
  retry: (href: string) => void;
}

export const HOME = "/";
export const CLOSE_MS = 600;
const CASCADE = { x: 30, y: 26, steps: 6 };

export const isApp = (path: string) => path !== HOME && !!findApp(path);

const centre = (el?: Element | null): Point | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

const isFullScreen = () => !isWindowed();

const blank = (href: string, extra: Partial<AppWin> = {}): AppWin => ({
  href,
  minimized: false,
  closing: false,
  failed: false,
  offset: { x: 0, y: 0 },
  rect: null,
  launchFrom: null,
  shown: false,
  ...extra,
});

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
  const current = router.pathname;
  useWindowedClass();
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
      if (!inFlight.current && currentRef.current === href) return;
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
      const win = at < 0 ? blank(current) : ws[at];
      const next = { ...win, Component, pageProps, minimized: false, closing: false, failed: false };
      return [...ws.filter((w) => w.href !== current), next];
    });
    if (!inFlight.current || inFlight.current === current) setFocused(current);
  }, [current, Component, pageProps]);

  const raise = (href: string, patch: Partial<AppWin> = {}) =>
    setWins((ws) => {
      const win = ws.find((w) => w.href === href);
      if (!win) return ws;
      return [...ws.filter((w) => w.href !== href), { ...win, ...patch }];
    });

  const nextFocus = (leaving: string): string | null => {
    if (isFullScreen()) return null;
    const rest = winsRef.current.filter((w) => w.href !== leaving && !w.minimized && !w.closing);
    return rest.length ? rest[rest.length - 1].href : null;
  };

  const focus = useCallback(
    (href: string | null) => {
      if (href === null) {
        setFocused(null);
        go(HOME);
        return;
      }
      const win = winsRef.current.find((w) => w.href === href);
      if (!win || win.closing) return;
      if (win.minimized) dropStash();
      if (focusedRef.current !== href || win.minimized) raise(href, { minimized: false });
      setFocused(href);
      if (!win.Component) go(href, true);
      else go(href);
    },
    [go]
  );

  const minimize = useCallback(
    (href: string) => {
      setWins((ws) => ws.map((w) => (w.href === href ? { ...w, minimized: true } : w)));
      if (focusedRef.current !== href) return;
      const next = nextFocus(href);
      setFocused(next);
      go(next ?? HOME);
    },
    [go]
  );

  const close = useCallback(
    (href: string) => {
      setWins((ws) => ws.map((w) => (w.href === href ? { ...w, closing: true } : w)));
      dropStash();
      if (focusedRef.current === href) {
        const next = nextFocus(href);
        setFocused(next);
        go(next ?? HOME);
      }
      closed.current.add(href);
      setTimeout(() => setWins((ws) => ws.filter((w) => w.href !== href)), CLOSE_MS);
    },
    [go]
  );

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
        setWins((ws) => [
          ...ws.filter((w) => w.href !== href),
          blank(href, { launchFrom: from, offset: { x: step * CASCADE.x, y: step * CASCADE.y } }),
        ]);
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
      go(href, !win.Component);
    },
    [go, minimize]
  );

  const showDesktop = useCallback(
    (toggle = true) => {
      const visible = winsRef.current.filter((w) => !w.minimized && !w.closing);
      if (visible.length) {
        stash.current = { hrefs: visible.map((w) => w.href), focused: focusedRef.current };
        setStashed(true);
        setWins((ws) => ws.map((w) => (w.closing ? w : { ...w, minimized: true })));
        setFocused(null);
        go(HOME);
        return;
      }
      const s = stash.current;
      dropStash();
      if (!toggle || !s) {
        setFocused(null);
        go(HOME);
        return;
      }
      const back = s.hrefs.filter((h) => winsRef.current.some((w) => w.href === h && !w.closing));
      if (!back.length) return;
      for (const href of back) prepareLaunch(href, document.querySelector(`.desktop-icon[data-app="${href}"]`));
      const next = s.focused && back.includes(s.focused) ? s.focused : back[back.length - 1];
      setWins((ws) => {
        const restored = ws.map((w) => (back.includes(w.href) ? { ...w, minimized: false } : w));
        const top = restored.find((w) => w.href === next);
        return top ? [...restored.filter((w) => w.href !== next), top] : restored;
      });
      setFocused(next);
      go(next);
    },
    [go]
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
    if (routed && !ws.some((w) => w.href === current)) ws = [...ws, blank(current, { Component, pageProps })];
    return ws;
  }, [wins, current, Component, pageProps]);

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
      place,
      markShown,
      retry,
      showDesktop,
      desktopShown: stashed && !list.some((w) => !w.minimized && !w.closing),
    }),
    [list, focused, isOpen, launch, focus, minimize, close, place, markShown, retry, showDesktop, stashed]
  );

  const layer = useMemo(() => ({ list, current, Component, pageProps }), [list, current, Component, pageProps]);

  return (
    <WindowsCtx.Provider value={api}>
      <LayerCtx.Provider value={layer}>{children}</LayerCtx.Provider>
    </WindowsCtx.Provider>
  );
}

export function WindowLayer() {
  const layer = useContext(LayerCtx);
  const { focused } = useWindows();
  if (!layer) return null;
  const { list, current, Component, pageProps } = layer;

  return (
    <>
      {!isApp(current) && <Component {...pageProps} />}
      {list.map((w, i) => (
        <SlotCtx.Provider key={w.href} value={{ ...w, z: i, focused: focused === w.href }}>
          {w.Component ? <PageHost Component={w.Component} pageProps={w.pageProps} /> : <AppWindow app={w.href} pending />}
        </SlotCtx.Provider>
      ))}
    </>
  );
}

const PageHost = memo(function PageHost({ Component, pageProps }: { Component: Page; pageProps?: Record<string, unknown> }) {
  return <Component {...pageProps} />;
});

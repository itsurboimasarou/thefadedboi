import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { navItems, type NavItem } from "@/lib/configs/nav.config";
import { isCompact, subscribeCompact } from "./useHuBarFit";
import { detectTablet } from "./useWindowed";

export interface ServerApp {
  kind: "module" | "server";
  id: string;
  href: string;
  label: { en: string; vi: string };
  heading?: { en: string; vi: string };
  icon: string;
  after?: string;
  expandable?: boolean;
  wide?: boolean;
  desktopOnly?: boolean;
  entry: string;
  css: string[];
  props: Record<string, unknown>;
}

const isDesktopUi = () => !detectTablet() && !isCompact();

export const useDesktopUi = (): boolean | null => useSyncExternalStore<boolean | null>(subscribeCompact, isDesktopUi, () => null);

const NONE: readonly ServerApp[] = [];
const HREF = /^\/[a-z0-9-]+$/;
const LOCAL_URL = /^\/(?!\/)[^\s\\]*$/;

const localized = (v: unknown): v is { en: string; vi: string } =>
  !!v && typeof (v as { en?: unknown }).en === "string" && typeof (v as { vi?: unknown }).vi === "string";

function wellFormed(raw: unknown): readonly ServerApp[] {
  if (!Array.isArray(raw)) return NONE;
  const out = raw.filter(
    (a): a is ServerApp =>
      !!a &&
      (a.kind === "module" || a.kind === "server") &&
      typeof a.href === "string" &&
      HREF.test(a.href) &&
      typeof a.icon === "string" &&
      localized(a.label) &&
      (a.heading === undefined || localized(a.heading)) &&
      typeof a.entry === "string" &&
      LOCAL_URL.test(a.entry) &&
      Array.isArray(a.css) &&
      a.css.every((c: unknown) => typeof c === "string" && LOCAL_URL.test(c)) &&
      !!a.props &&
      typeof a.props === "object"
  );
  return out.length ? out : NONE;
}

export const wellFormedApp = (raw: unknown): ServerApp | null => wellFormed([raw])[0] ?? null;

let asked: Promise<readonly ServerApp[] | null> | null = null;

const ask = () =>
  (asked ??= fetch("/api/apps", { cache: "no-store", credentials: "same-origin" })
    .then((r) => (r.ok ? r.json().then((b: { apps?: unknown } | null) => wellFormed(b?.apps), () => NONE) : NONE))
    .catch(() => {
      asked = null;
      return null;
    }));

export function useServerAppList(fromProps: unknown): readonly ServerApp[] {
  const [apps, setApps] = useState(() => wellFormed(fromProps));
  useEffect(() => {
    let live = true;
    ask().then((a) => {
      if (live && a) setApps(a);
    });
    return () => {
      live = false;
    };
  }, []);
  return apps;
}

export const ServerAppsCtx = createContext<readonly ServerApp[]>(NONE);
export const useServedApps = () => useContext(ServerAppsCtx);

const shown = (a: ServerApp, desktop: boolean | null) => !a.desktopOnly || desktop === true;

export function useServerApps(): readonly ServerApp[] {
  const apps = useServedApps();
  const desktop = useDesktopUi();
  return useMemo(() => apps.filter((a) => a.kind === "server" && shown(a, desktop)), [apps, desktop]);
}

export function mergeNav(base: readonly NavItem[], modules: readonly ServerApp[]): NavItem[] {
  const out = [...base];
  for (const m of modules) {
    if (out.some((i) => i.href === m.href)) continue;
    const item: NavItem = { href: m.href, label: m.label, icon: m.icon, expandable: m.expandable, wide: m.wide };
    const at = m.after ? out.findIndex((i) => i.href === m.after) : -1;
    if (at >= 0) out.splice(at + 1, 0, item);
    else out.push(item);
  }
  return out;
}

export function useNavItems(): readonly NavItem[] {
  const apps = useServedApps();
  const desktop = useDesktopUi();
  return useMemo(() => mergeNav(navItems, apps.filter((a) => a.kind === "module" && shown(a, desktop))), [apps, desktop]);
}

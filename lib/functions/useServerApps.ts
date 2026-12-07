import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { isCompact, subscribeCompact } from "./useHuBarFit";
import { detectTablet } from "./useWindowed";

export interface ServerApp {
  href: string;
  label: { en: string; vi: string };
  icon: string;
  expandable?: boolean;
  wide?: boolean;
  desktopOnly?: boolean;
}

const isDesktopUi = () => !detectTablet() && !isCompact();

export const useDesktopUi = (): boolean | null => useSyncExternalStore<boolean | null>(subscribeCompact, isDesktopUi, () => null);

const NONE: readonly ServerApp[] = [];
const HREF = /^\/[a-z0-9-]+$/;

function wellFormed(raw: unknown): readonly ServerApp[] {
  if (!Array.isArray(raw)) return NONE;
  const out = raw.filter(
    (a): a is ServerApp =>
      !!a &&
      typeof a.href === "string" &&
      HREF.test(a.href) &&
      typeof a.icon === "string" &&
      typeof a.label?.en === "string" &&
      typeof a.label?.vi === "string"
  );
  return out.length ? out : NONE;
}

let asked: Promise<readonly ServerApp[] | null> | null = null;

const ask = () =>
  (asked ??= fetch("/api/services/apps", { cache: "no-store", credentials: "same-origin" })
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

export function useServerApps(): readonly ServerApp[] {
  const apps = useServedApps();
  const desktop = useDesktopUi();
  return useMemo(() => apps.filter((a) => !a.desktopOnly || desktop === true), [apps, desktop]);
}

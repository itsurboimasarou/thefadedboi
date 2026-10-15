import { useEffect, useReducer } from "react";
import type { ThemeDef, ThemeIcon } from "./types";
import { useLookTheme } from "./look";

type IconSet = Record<string, ThemeIcon>;

const loaded = new Map<string, IconSet>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

function load(theme: ThemeDef) {
  if (!theme.icons || loaded.has(theme.id) || loading.has(theme.id)) return;
  loading.add(theme.id);
  theme
    .icons()
    .then((set) => {
      loaded.set(theme.id, set);
      listeners.forEach((l) => l());
    })
    .catch(() => {})
    .finally(() => loading.delete(theme.id));
}

export function useLookIcons(): IconSet | null {
  const theme = useLookTheme();
  const [, bump] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    if (!theme.icons) return;
    listeners.add(bump);
    load(theme);
    return () => {
      listeners.delete(bump);
    };
  }, [theme]);

  return loaded.get(theme.id) ?? null;
}

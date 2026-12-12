import * as preact from "preact";
import * as hooks from "preact/hooks";
import * as compat from "preact/compat";
import * as jsxRuntime from "preact/jsx-runtime";
import type { ComponentType } from "react";

const SHARED_GLOBAL = "__TFB_SHARED__";

function shareLibs() {
  const g = globalThis as Record<string, unknown>;
  g[SHARED_GLOBAL] ??= Object.freeze({
    preact,
    "preact/hooks": hooks,
    "preact/compat": compat,
    "preact/jsx-runtime": jsxRuntime,
  });
}

function ensureStylesheet(href: string) {
  if (document.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

export type Screen = ComponentType<Record<string, unknown>>;

const loaded = new Map<string, Promise<Screen>>();

export function loadScreen(entry: string, css: readonly string[]): Promise<Screen> {
  shareLibs();
  for (const href of css) ensureStylesheet(href);
  let screen = loaded.get(entry);
  if (!screen) {
    screen = import(/* @vite-ignore */ entry).then((mod: { default?: unknown }) => {
      if (typeof mod.default !== "function") throw new Error(`${entry} has no default screen export`);
      return mod.default as Screen;
    });
    loaded.set(entry, screen);
    screen.catch(() => loaded.delete(entry));
  }
  return screen;
}

export function useScreen(entry: string, css: readonly string[]): { Screen: Screen | null; failed: boolean } {
  const [state, setState] = hooks.useState<{ entry: string; Screen: Screen | null; failed: boolean }>({ entry, Screen: null, failed: false });
  hooks.useEffect(() => {
    let live = true;
    loadScreen(entry, css).then(
      (Screen) => live && setState({ entry, Screen, failed: false }),
      () => live && setState({ entry, Screen: null, failed: true })
    );
    return () => {
      live = false;
    };
  }, [entry]);
  return state.entry === entry ? state : { Screen: null, failed: false };
}

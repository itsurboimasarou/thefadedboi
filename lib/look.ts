import { useSyncExternalStore } from "react";
import { createSetting } from "@/lib/setting";
import { DEFAULT_THEME, RENAMED_THEMES, findTheme, themes } from "./configs/themes.config";
import type { ThemeDef, ThemePalette } from "./types";
import { homeStatus } from "./configs/home.config";

export const LOOK_KEY = "look";
export const LOOK_EVT = "look-change";
export const LOOK_COLORS_EVT = "look-colors-change";
export const LOOK_PALETTE_EVT = "look-palette-change";
export const lookColorsKey = (id: string) => `look-colors-${id}`;
export const lookPaletteKey = (id: string) => `look-palette-${id}`;

const lookSetting = createSetting<string>({
  key: LOOK_KEY,
  event: LOOK_EVT,
  fallback: DEFAULT_THEME,
  parse: (raw) => {
    const theme = findTheme(raw);
    return inSeason(theme) ? theme.id : DEFAULT_THEME;
  },
  apply: (id) => {
    const root = document.documentElement;
    const theme = findTheme(id);
    root.dataset.look = theme.id;
    root.dataset.lookColors = usesPageColors(id) ? "page" : "theme";
    const palette = getPalette(theme);
    if (palette) root.dataset.lookPalette = palette.key;
    else delete root.dataset.lookPalette;
    if (theme.windowMotion) root.dataset.windowMotion = theme.windowMotion;
    else delete root.dataset.windowMotion;
  },
});

export function getPalette(theme: ThemeDef = getLookTheme()): ThemePalette | undefined {
  if (!theme.palettes?.length) return undefined;
  if (usesPageColors(theme.id)) return theme.palettes[0];
  let key: string | null = null;
  try {
    key = localStorage.getItem(lookPaletteKey(theme.id));
  } catch {}
  return theme.palettes.find((p) => p.key === key) ?? theme.palettes[0];
}

export function setPalette(key: string, theme: ThemeDef = getLookTheme()) {
  if (!theme.palettes?.some((p) => p.key === key)) return;
  try {
    localStorage.setItem(lookPaletteKey(theme.id), key);
  } catch {}
  if (theme.id === getLook()) document.documentElement.dataset.lookPalette = key;
  window.dispatchEvent(new CustomEvent(LOOK_PALETTE_EVT, { detail: key }));
}

const subscribePalette = (onChange: () => void) => {
  window.addEventListener(LOOK_EVT, onChange);
  window.addEventListener(LOOK_COLORS_EVT, onChange);
  window.addEventListener(LOOK_PALETTE_EVT, onChange);
  return () => {
    window.removeEventListener(LOOK_EVT, onChange);
    window.removeEventListener(LOOK_COLORS_EVT, onChange);
    window.removeEventListener(LOOK_PALETTE_EVT, onChange);
  };
};

export const usePalette = (theme?: ThemeDef): string | null =>
  useSyncExternalStore(subscribePalette, () => getPalette(theme)?.key ?? null, () => null);

export function getForcedScheme(theme: ThemeDef = getLookTheme()): "dark" | "light" | undefined {
  return getPalette(theme)?.scheme ?? theme.scheme;
}

export const useForcedScheme = (theme?: ThemeDef): "dark" | "light" | undefined =>
  useSyncExternalStore(subscribePalette, () => getForcedScheme(theme), () => undefined);

export const getLook = lookSetting.get;
export const setLook = lookSetting.set;
export const useLook = lookSetting.use;

export const getLookTheme = (): ThemeDef => findTheme(getLook());
export const useLookTheme = (): ThemeDef => findTheme(useLook());

export function usesPageColors(id: string = getLook()): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(lookColorsKey(id)) === "page";
  } catch {
    return false;
  }
}

export function setPageColors(on: boolean, id: string = getLook()) {
  const theme = findTheme(id);
  try {
    if (on) localStorage.setItem(lookColorsKey(id), "page");
    else localStorage.removeItem(lookColorsKey(id));
  } catch {}
  if (id === getLook()) document.documentElement.dataset.lookColors = on ? "page" : "theme";
  if (on && theme.palettes?.length) {
    setPalette(theme.palettes[0].key, theme);
  }
  window.dispatchEvent(new CustomEvent(LOOK_COLORS_EVT, { detail: on }));
}

export function getThemeAccent(): ThemeDef["accent"] {
  const theme = getLookTheme();
  if (!theme.accent || usesPageColors(theme.id)) return undefined;
  return getPalette(theme)?.accent ?? theme.accent;
}

const subscribeColors = (onChange: () => void) => {
  window.addEventListener(LOOK_EVT, onChange);
  window.addEventListener(LOOK_COLORS_EVT, onChange);
  window.addEventListener(LOOK_PALETTE_EVT, onChange);
  return () => {
    window.removeEventListener(LOOK_EVT, onChange);
    window.removeEventListener(LOOK_COLORS_EVT, onChange);
    window.removeEventListener(LOOK_PALETTE_EVT, onChange);
  };
};

export const useThemeAccent = (): ThemeDef["accent"] =>
  useSyncExternalStore(subscribeColors, getThemeAccent, () => undefined);

const SEASON_ZONE = homeStatus.timezone;
const dateKey = (month: number, day: number) => month * 100 + day;
let today = { at: -Infinity, key: 0, year: 0 };

function zoneToday() {
  const now = Date.now();
  if (now - today.at < 60_000) return today;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: SEASON_ZONE, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(now));
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  today = { at: now, key: dateKey(pick("month"), pick("day")), year: pick("year") };
  return today;
}
const todayKey = () => zoneToday().key;

export function inSeasonNow(theme: ThemeDef): boolean {
  if (!theme.season || typeof window === "undefined") return false;
  const from = dateKey(...theme.season.from);
  const to = dateKey(...theme.season.to);
  const key = todayKey();
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

export function seasonRun(theme: ThemeDef): number {
  const { key, year } = zoneToday();
  if (!theme.season) return year;
  const from = dateKey(...theme.season.from);
  const to = dateKey(...theme.season.to);
  return from > to && key <= to ? year - 1 : year;
}

export function inSeason(theme: ThemeDef): boolean {
  if (!theme.season || typeof window === "undefined") return true;
  const from = dateKey(...theme.season.from);
  const to = dateKey(...theme.season.to);
  const key = todayKey();
  return from <= to ? key >= from && key <= to : key >= from || key <= to;
}

export const lookSchemeInit = (() => {
  const ids = JSON.stringify(themes.map((t) => t.id));
  const seasons = JSON.stringify(Object.fromEntries(themes.filter((t) => t.season).map((t) => [t.id, [dateKey(...t.season!.from), dateKey(...t.season!.to)]])));
  const schemes = JSON.stringify(Object.fromEntries(themes.filter((t) => t.scheme).map((t) => [t.id, t.scheme])));
  const paletteSchemes = JSON.stringify(
    Object.fromEntries(
      themes
        .filter((t) => t.palettes?.some((p) => p.scheme))
        .map((t) => [t.id, { first: t.palettes![0].key, all: Object.fromEntries(t.palettes!.map((p) => [p.key, p.scheme ?? ""])) }])
    )
  );
  const fallback = JSON.stringify(DEFAULT_THEME);
  const renamed = JSON.stringify(RENAMED_THEMES);
  return `var lk=${fallback};try{lk=localStorage.getItem(${JSON.stringify(LOOK_KEY)});var rn=(${renamed})[lk];if(rn){var oc=localStorage.getItem("look-colors-"+lk);localStorage.setItem(${JSON.stringify(LOOK_KEY)},rn);if(oc!==null){localStorage.setItem("look-colors-"+rn,oc);localStorage.removeItem("look-colors-"+lk);}lk=rn;}if(${ids}.indexOf(lk)<0)lk=${fallback};var se=(${seasons})[lk];if(se){var pp=new Intl.DateTimeFormat("en-US",{timeZone:${JSON.stringify(SEASON_ZONE)},month:"numeric",day:"numeric"}).formatToParts(new Date()),mm=0,dd=0;for(var pi=0;pi<pp.length;pi++){if(pp[pi].type==="month")mm=+pp[pi].value;if(pp[pi].type==="day")dd=+pp[pi].value;}var md=mm*100+dd;if(!(se[0]<=se[1]?md>=se[0]&&md<=se[1]:md>=se[0]||md<=se[1]))lk=${fallback};}var sc=(${schemes})[lk];var ps=(${paletteSchemes})[lk];if(ps){var psk=localStorage.getItem("look-colors-"+lk)==="page"?ps.first:localStorage.getItem("look-palette-"+lk);if(!(psk in ps.all))psk=ps.first;if(ps.all[psk])sc=ps.all[psk];}if(sc){t=sc;document.documentElement.dataset.theme=t;}}catch(e){lk=${fallback};}`;
})();

export const lookInit = (() => {
  const ids = JSON.stringify(themes.map((t) => t.id));
  const tones = (a: NonNullable<ThemeDef["accent"]>) => {
    const light = a.light ?? a.dark;
    return {
      dark: [a.dark.accent, a.dark.soft, a.dark.contrast],
      light: [light.accent, light.soft, light.contrast],
    };
  };
  const accents = JSON.stringify(Object.fromEntries(themes.filter((t) => t.accent).map((t) => [t.id, tones(t.accent!)])));
  const palettes = JSON.stringify(
    Object.fromEntries(
      themes
        .filter((t) => t.palettes?.length)
        .map((t) => [t.id, { first: t.palettes![0].key, all: Object.fromEntries(t.palettes!.map((p) => [p.key, tones(p.accent)])) }])
    )
  );
  const motions = JSON.stringify(Object.fromEntries(themes.filter((t) => t.windowMotion).map((t) => [t.id, t.windowMotion])));
  return `try{if(${ids}.indexOf(lk)<0)lk=${JSON.stringify(DEFAULT_THEME)};var de=document.documentElement;de.dataset.look=lk;var wm=(${motions})[lk];if(wm)de.dataset.windowMotion=wm;var pc=localStorage.getItem("look-colors-"+lk)==="page";de.dataset.lookColors=pc?"page":"theme";var la=(${accents})[lk];var pl=(${palettes})[lk];if(pl){var pk=pc?pl.first:localStorage.getItem("look-palette-"+lk);if(!pl.all[pk])pk=pl.first;de.dataset.lookPalette=pk;la=pl.all[pk];}if(pc)la=null;if(la){var ld=la.dark;la=la[t==="light"?"light":"dark"];var ls=document.documentElement.style;ls.setProperty("--accent-custom",la[0]);ls.setProperty("--accent-soft-custom",la[1]);ls.setProperty("--accent-contrast-custom",la[2]);ls.setProperty("--accent-dark-custom",ld[0]);ls.setProperty("--accent-soft-dark-custom",ld[1]);ls.setProperty("--accent-contrast-dark-custom",ld[2]);}}catch(e){}`;
})();

import { createElement, type CSSProperties, type ReactElement } from "react";
import { useLookTheme } from "@/lib/look";
import { useThemeAssetsRev } from "@/lib/themeAssets";
import { useHoverMotion } from "@/lib/functions/useHoverMotion";
import type { ThemeIconGlyph } from "@/lib/types";
import { CORE_SPRITE_URL, coreIconMap } from "@/lib/icon-sprites";
import { brandPaths, type BrandName } from "@/lib/brand-paths";

export type IconWeight = "Filled" | "Regular";

const p = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const custom: Record<string, ReactElement> = {
  ghost: <svg {...p} stroke="none" fill="currentColor" fillRule="evenodd"><path d="M3.6 10.4a8.4 8.4 0 0 1 16.8 0v9.5a2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0ZM8.3 10a1.35 1.8 0 1 0 2.7 0 1.35 1.8 0 1 0-2.7 0ZM13 10a1.35 1.8 0 1 0 2.7 0 1.35 1.8 0 1 0-2.7 0ZM11 14a1 1.4 0 1 0 2 0 1 1.4 0 1 0-2 0Z" /></svg>,
  dot: <svg {...p} fill="currentColor"><circle cx="12" cy="12" r="3.5" /></svg>,
  shapeRounded: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="19" height="10" rx="3" /></svg>,
  shapePill: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="19" height="10" rx="5" /></svg>,
  triangles: <svg {...p} fill="currentColor"><path d="M7.5 5.5 12 13H3Z" /><path d="M16.5 5.5 21 13h-9Z" /><path d="M12 14.5l4.5 6h-9Z" /></svg>,
  triangle: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M12 5 20 18.5H4Z" /></svg>,
  rhombus: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M9 6.5h11.5L15 17.5H3.5Z" /></svg>,
  diamond: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M12 3.5 18.5 12 12 20.5 5.5 12Z" /></svg>,
  luminated: <svg {...p} fill="currentColor" strokeWidth={1.6}><path d="M12 2 13.53 8.3 17.8 6.2 15.7 10.47 22 12 15.7 13.53 17.8 17.8 13.53 15.7 12 22 10.47 15.7 6.2 17.8 8.3 13.53 2 12 8.3 10.47 6.2 6.2 10.47 8.3Z" /></svg>,
  rainbow: <svg {...p} viewBox="0 -2 24 24"><path d="M3 17a9 9 0 0 1 18 0" /><path d="M6.5 17a5.5 5.5 0 0 1 11 0" /><path d="M10 17a2 2 0 0 1 4 0" /></svg>,
  dualBlock: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="6.5" height="10" rx="3" /><rect x="12" y="7" width="9.5" height="10" rx="3" /></svg>,
  power: <svg {...p} strokeWidth={2}><path d="M12 3v8" /><path d="M6.6 6.6a8 8 0 1 0 10.8 0" /></svg>,
};

const brand = { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
export const brandMark = (name: BrandName) => (
  <svg {...brand} fillRule="evenodd"><path d={brandPaths[name]} /></svg>
);

const osMarks: Record<string, ReactElement> = {
  osIos: brandMark("ios"),
  osApple: brandMark("apple"),
  osAndroid: brandMark("android"),
  osChrome: brandMark("chrome"),
  osGoogle: brandMark("google"),
  osLinux: brandMark("linux"),
  osUbuntu: brandMark("ubuntu"),
  osFedora: brandMark("fedora"),
  osDebian: brandMark("debian"),
  osArch: brandMark("arch"),
  osKali: brandMark("kali"),
  osMint: brandMark("mint"),
  osManjaro: brandMark("manjaro"),
  osSuse: brandMark("suse"),
  osPop: brandMark("pop"),
  osGentoo: brandMark("gentoo"),
  osNixos: brandMark("nixos"),
  osElementary: brandMark("elementary"),
  osZorin: brandMark("zorin"),
  osSteam: brandMark("steam"),
  osWindows: brandMark("windows"),
};

const osMap: ReadonlyArray<readonly [RegExp, string]> = [
  [/ipados|macos|mac os|os x/, "osApple"],
  [/\bios\b|iphone os/, "osIos"],
  [/windows/, "osWindows"],
  [/android/, "osAndroid"],
  [/chrome ?os|chromium ?os/, "osChrome"],
  [/googlebook/, "osGoogle"],
  [/ubuntu/, "osUbuntu"],
  [/fedora/, "osFedora"],
  [/debian/, "osDebian"],
  [/\barch\b/, "osArch"],
  [/kali/, "osKali"],
  [/mint/, "osMint"],
  [/manjaro/, "osManjaro"],
  [/suse/, "osSuse"],
  [/pop!?_os/, "osPop"],
  [/gentoo/, "osGentoo"],
  [/nixos/, "osNixos"],
  [/elementary/, "osElementary"],
  [/zorin/, "osZorin"],
  [/steam ?os/, "osSteam"],
  [/linux/, "osLinux"],
];

export function osIconFor(value: string): string {
  const v = value.toLowerCase();
  const hit = osMap.find(([re]) => re.test(v));
  return hit ? hit[1] : "os";
}

const specMap: ReadonlyArray<readonly [string, string]> = [
  ["motherboard", "motherboard"], ["mainboard", "motherboard"], ["mobo", "motherboard"],
  ["display", "display"], ["screen", "display"],
  ["chip", "chip"], ["cpu", "chip"], ["processor", "chip"], ["soc", "chip"], ["apu", "chip"],
  ["memory", "memory"], ["ram", "memory"],
  ["camera", "camera"],
  ["battery", "battery"],
  ["gpu", "gpu"], ["graphics", "gpu"], ["video", "gpu"],
  ["os", "os"], ["software", "os"],
  ["weight", "weight"],
  ["storage", "storage"],
  ["model", "tag"],
];

export function specIconFor(label: string, value?: string): string {
  const l = label.toLowerCase();
  const hit = specMap.find(([k]) => l.includes(k));
  const name = hit ? hit[1] : "dot";
  return name === "os" && value ? osIconFor(value) : name;
}

function renderSprite(href: string, id: string, viewBox = "0 0 20 20", className?: string, size?: number | string): ReactElement {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <use href={`${href}#${id}`} />
    </svg>
  );
}

/** Standalone core SVG glyph (no `.icn` wrapper) for inline SVG slots like `.chev` or `.contact-icon`. */
export function CoreGlyph({
  name,
  weight = "Filled",
  size,
  className,
}: {
  name: string;
  weight?: IconWeight;
  size?: number | string;
  className?: string;
}) {
  const entry = coreIconMap[name];
  if (!entry) return custom[name] ?? custom.dot;
  const id = Array.isArray(entry) ? entry[weight === "Regular" ? 0 : 1] : entry;
  return renderSprite(CORE_SPRITE_URL, id, "0 0 20 20", className, size);
}

function renderGlyph(def: ThemeIconGlyph): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={def.viewBox} fill="currentColor" aria-hidden="true">
      {def.elements.map((el, i) => {
        const props: Record<string, string | number> = {};
        for (const [k, v] of Object.entries(el.attributes)) {
          const rk = k === "fill-rule" ? "fillRule" : k === "clip-rule" ? "clipRule" : k === "stroke-width" ? "strokeWidth" : k === "stroke-linecap" ? "strokeLinecap" : k === "stroke-linejoin" ? "strokeLinejoin" : k;
          props[rk] = v;
        }
        return createElement(el.tag, { key: i, ...props });
      })}
    </svg>
  );
}

interface IconProps {
  name: string;
  size?: number | string;
  className?: string;
  weight?: IconWeight;
  plain?: boolean;
}

export default function Icon({ name, size = 20, className = "", weight, plain }: IconProps) {
  useThemeAssetsRev();
  const themed = useLookTheme().icons;
  const fallbackName = name === "about" ? "info" : name;
  const motion = themed?.motion?.[name] ?? themed?.motion?.[fallbackName];
  const ref = useHoverMotion<HTMLSpanElement>(motion);
  const glyph = themed?.swap?.[name] ?? themed?.swap?.[fallbackName] ?? fallbackName;
  const themedSprite = themed?.sprite;
  const themedSpriteEntry = themedSprite?.map[glyph];
  const themedGlyph = themed?.glyphs?.[glyph];
  const coreEntry = coreIconMap[glyph];
  const art = plain ? undefined : themed?.images?.[name];

  let svg: ReactElement;
  if (art) {
    const small = typeof size === "number" && size <= 18;
    svg = <img src={small ? art.small : art.large} alt="" aria-hidden="true" draggable={false} loading="eager" decoding="sync" />;
  } else if (themedSprite && themedSpriteEntry) {
    const symId = Array.isArray(themedSpriteEntry)
      ? themedSpriteEntry[(weight ?? themed?.weight) === "Filled" ? 1 : 0]
      : themedSpriteEntry;
    svg = renderSprite(themedSprite.href, symId, themedSprite.viewBox);
  } else if (themedGlyph) {
    const def = Array.isArray(themedGlyph)
      ? themedGlyph[(weight ?? themed?.weight) === "Filled" ? 1 : 0]
      : (themedGlyph as ThemeIconGlyph);
    svg = renderGlyph(def);
  } else if (coreEntry) {
    const symId = Array.isArray(coreEntry)
      ? coreEntry[(themed?.weight ?? weight) === "Regular" ? 0 : 1]
      : coreEntry;
    svg = renderSprite(CORE_SPRITE_URL, symId, "0 0 20 20");
  } else {
    svg = custom[glyph] ?? osMarks[glyph] ?? custom.dot;
  }

  return (
    <span
      ref={ref}
      className={`icn ${className}`}
      data-icon={name}
      data-motion={motion}
      style={{ width: size, height: size, "--icn-size": typeof size === "number" ? `${size}px` : size } as CSSProperties}
    >
      {svg}
    </span>
  );
}

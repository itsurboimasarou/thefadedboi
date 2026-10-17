import { useSyncExternalStore } from "react";
import { useGlass } from "@/components/controls/GlassMode";
import { useLiteMode } from "@/components/controls/LiteMode";
import { useStars, useStarRate } from "@/components/controls/StarMode";
import {
  useAccentBgMotion,
  useDriftSpeed,
  useGradientChoice,
  useGrain,
} from "@/components/controls/AccentBackground";
import { usePrsmMusic, usePrsmStyle, usePrsmWave } from "@/components/controls/Luminated";
import { useFlowMotion, useFlowMusic, useFlowStyle } from "@/components/themes/elegant/flow";
import { useLook } from "./look";
import { createSetting } from "./setting";
import {
  resolveMedia,
  useBackdropAvailability,
  useBackdropChoice,
  useBackdropMedia,
  useMediaBackdrop,
} from "./backdrop";

export type PerfStatus = "good" | "fine" | "overloaded" | "unmeasured" | "off";
export type GpuTier = "high" | "mid" | "low";

export interface GpuInfo {
  tier: GpuTier;
  name: string | null;
  renderer: string | null;
  tiered: boolean;
  unmeasured?: "intelMac" | "software";
  generic?: boolean;
  generalized?: boolean;
}

const UNKNOWN: GpuInfo = { tier: "mid", name: null, renderer: null, tiered: true };
let gpu: GpuInfo | null = null;

const LOW = [
  /swiftshader|llvmpipe|software|basic render/,
  /mali-(4|t)|mali-g(3|5)\d|adreno (\(tm\) )?([2-5]\d\d|61[0-5])|powervr|videocore/,
  /\bu?hd graphics\b|\biris(\(r\)|\(tm\))?\s+(plus\s+|pro\s+)?graphics\b|\biris (pro |plus )?opengl engine|\bgma\b/,
  /radeon(\(tm\))?\s+(rx\s+)?vega\s+(3|6|7|8|9|10|11)\b|\b(raven2?|picasso|renoir|lucienne|cezanne|barcelo|dali|pollock)\b|radeon hd|radeon(\(tm\))?\s+r[2-7]\s+graphics/,
  /geforce (8|9)\d{3}\b|geforce (gtx |gts |gt )?([2-5]\d\d|6[0-5]\d|7[0-4]\d)\b|\bgt 10[13]0\b|\bgtx? 1630\b/,
];
const ENTRY = /gtx (6[6-9]\d|7[5-9]\d|9[56]0|10[35]0|16[35]0)|rtx 2050|geforce (gt|mx) ?\d|\bmx ?\d{3}/;
const MOBILE_HIGH = /adreno (\(tm\) )?(750|8[2-6]\d)|g720-immortalis|immortalis-g720|mali-g925|immortalis-g925|mali-g\d-(ultra|premium)/;
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/;
const HIGH = /rtx|gtx|geforce|quadro|radeon (rx|pro)|\brx \d{3,4}|arc\b|apple m\d|titan/;

function appleA(key: string): GpuTier | null {
  const a = key.match(/apple a(\d+)/);
  if (!a) return null;
  const n = Number(a[1]);
  return n >= 15 ? "high" : n >= 12 ? "mid" : "low";
}

function tidy(renderer: string) {
  const angle = renderer.match(/^ANGLE \([^,]*,\s*([^,]+)/);
  return (angle ? angle[1] : renderer)
    .replace(/\s*\(0x[0-9a-f]+\)/gi, "")
    .replace(/\s+(Direct3D|OpenGL|Metal|Vulkan).*$/i, "")
    .trim();
}

function library(raw: string, webgl2: boolean) {
  const d3d = raw.match(/Direct3D ?(\d+)|D3D(\d+)/i);
  const api = d3d
    ? `Direct3D ${d3d[1] ?? d3d[2]}`
    : /Metal/i.test(raw) ? "Metal"
    : /Vulkan/i.test(raw) ? "Vulkan"
    : /OpenGL ES/i.test(raw) ? "OpenGL ES"
    : /OpenGL/i.test(raw) ? "OpenGL"
    : null;
  const level = webgl2 ? "WebGL 2" : "WebGL 1";
  return api ? `${api} (${level})` : level;
}

function appleDevice(renderer: string, appleSilicon: boolean): GpuInfo {
  const ua = navigator.userAgent;
  if (/iPhone|iPod/.test(ua)) return { tier: "mid", name: "iPhone", renderer, tiered: false };
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return { tier: "mid", name: "iPad", renderer, tiered: false };
  }
  if (!appleSilicon) return { tier: "mid", name: "Intel Mac", renderer, tiered: false, unmeasured: "intelMac" };
  return { tier: "high", name: "Mac", renderer, tiered: false, generic: true };
}

function detect(): GpuInfo {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    const gl = (gl2 ?? canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return { tier: "low", name: null, renderer: null, tiered: true };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const reported = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    const generalized = /,\s*or similar\s*$/i.test(reported);
    const raw = reported.replace(/,\s*or similar\s*$/i, "");
    const appleSilicon = !!(gl.getExtension("WEBGL_compressed_texture_astc") || gl.getExtension("WEBGL_compressed_texture_etc"));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const renderer = library(raw, !!gl2);
    if (!raw) return { ...UNKNOWN, renderer };
    const key = raw.toLowerCase();
    if (key.trim() === "apple gpu") return appleDevice(renderer, appleSilicon);
    if (SOFTWARE.test(key)) return { tier: "low", name: tidy(raw) || null, renderer, tiered: false, unmeasured: "software" };
    const tier: GpuTier = appleA(key) ?? (LOW.some((r) => r.test(key)) ? "low" : ENTRY.test(key) ? "mid" : HIGH.test(key) || MOBILE_HIGH.test(key) ? "high" : "mid");
    const apple = raw.match(/Apple [AM]\d+[XZ]?(?: (?:Pro|Max|Ultra|Bionic))?/);
    if (apple) return { tier, name: apple[0], renderer, tiered: true, generalized };
    return { tier, name: tidy(raw) || null, renderer, tiered: true, generalized };
  } catch {
    return UNKNOWN;
  }
}

const noop = () => () => {};
const readGpu = () => (gpu ??= detect());

export function useGpu(): GpuInfo {
  return useSyncExternalStore(noop, readGpu, () => UNKNOWN);
}

const MID_HEAVY = 3.25;

const hoverPointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const BUDGET: Record<GpuTier, [number, number]> = {
  high: [9, 14],
  mid: [4, 8],
  low: [1.5, 4],
};

export const PERF_ICONS: Record<PerfStatus, string> = {
  good: "leaf",
  fine: "bolt",
  overloaded: "caution",
  unmeasured: "boltOff",
  off: "boltOff",
};

export const PERF_MEASURE_KEY = "perf-measure";
const measureSetting = createSetting<boolean>({
  key: PERF_MEASURE_KEY,
  event: "perf-measure-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? null : "0"),
});
export const usePerfMeasure = measureSetting.use;
export const setPerfMeasure = measureSetting.set;

export type PerfCost =
  | "glassAll" | "glassBar" | "stars" | "video" | "gradient" | "drift" | "grain"
  | "prsm" | "prsmLight" | "prsmMusic"
  | "flow" | "flowDots" | "flowMusic";

export interface PerfItem {
  key: PerfCost;
  cost: number;
  suggested: boolean;
}

export interface Perf {
  status: PerfStatus;
  gpu: GpuInfo;
  lite: boolean;
  load: number;
  good: number;
  fine: number;
  items: PerfItem[];
}

export function usePerf(): Perf {
  const info = useGpu();
  const lite = useLiteMode();
  const glass = useGlass();
  const stars = useStars();
  const starRate = useStarRate();
  const backdrop = useBackdropChoice();
  const gradient = useGradientChoice();
  const drift = useAccentBgMotion();
  const driftSpeed = useDriftSpeed();
  const grain = useGrain();
  const prsmStyle = usePrsmStyle();
  const prsmWave = usePrsmWave();
  const prsmMusic = usePrsmMusic();
  const avail = useBackdropAvailability();
  const mediaOn = useMediaBackdrop();
  const media = useBackdropMedia();
  const look = useLook();
  const flowStyle = useFlowStyle();
  const flowMotion = useFlowMotion();
  const flowMusic = useFlowMusic();
  const measure = usePerfMeasure();

  const costs: [PerfCost, number][] = [];
  if (!lite) {
    if (glass === "hubar") costs.push(["glassBar", 1]);
    if (glass === "all") costs.push(["glassAll", 3]);
    if (stars) costs.push(["stars", 1 + starRate * 0.5]);
    if (resolveMedia(avail, mediaOn, media) === "video") costs.push(["video", 2]);
    if (backdrop === "gradient" && gradient !== "none") {
      costs.push(["gradient", 1]);
      const mid = info.tier === "mid";
      if (gradient !== "linear" && drift) costs.push(["drift", (mid ? MID_HEAVY : 0.75) + 0.25 * driftSpeed]);
      const grainCost = (grain - 50) / 50;
      if (mid ? grain > 50 : grainCost >= 0.3) costs.push(["grain", (mid ? MID_HEAVY : 0) + grainCost]);
    }
    if (backdrop === "luminated") {
      costs.push(["prsm", 2]);
      if (prsmStyle === "cursor" || (prsmStyle === "gradient" && prsmWave)) costs.push(["prsmLight", 1]);
      if (prsmMusic) costs.push(["prsmMusic", 2]);
    }
    const themeBackdrop = backdrop === "none" || (backdrop === "gradient" && gradient === "none");
    if (look === "elegant" && themeBackdrop && flowMotion) {
      costs.push(["flow", 0.5]);
      if (flowStyle === "2" && hoverPointer()) costs.push(["flowDots", 1]);
      if (flowStyle === "2" && flowMusic) costs.push(["flowMusic", 0.5]);
    }
  }
  costs.sort((a, b) => b[1] - a[1]);

  const load = costs.reduce((sum, [, c]) => sum + c, 0);
  const [good, fine] = BUDGET[info.tier];
  const status: PerfStatus = !measure ? "off" : info.unmeasured ? "unmeasured" : load <= good ? "good" : load <= fine ? "fine" : "overloaded";

  let over = load - good;
  const items = costs.map(([key, cost]) => {
    const suggested = over > 0;
    if (suggested) over -= cost;
    return { key, cost, suggested };
  });

  return { status, gpu: info, lite, load, good, fine, items };
}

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
import {
  resolveMedia,
  useBackdropAvailability,
  useBackdropChoice,
  useBackdropMedia,
  useMediaBackdrop,
} from "./backdrop";

export type PerfStatus = "good" | "fine" | "overloaded";
export type GpuTier = "high" | "mid" | "low";

export interface GpuInfo {
  tier: GpuTier;
  name: string | null;
  renderer: string | null;
  tiered: boolean;
}

const UNKNOWN: GpuInfo = { tier: "mid", name: null, renderer: null, tiered: true };
let gpu: GpuInfo | null = null;

const LOW = /swiftshader|llvmpipe|software|basic render|mali-(4|t)|mali-g(3|5)\d|adreno \(tm\) [2-5]\d\d|adreno [2-5]\d\d|powervr|videocore|hd graphics (2|3|4|5)\d\d\d?\b|intel\(r\) hd graphics\b(?! (6|p6))|gma|geforce (gt )?[2-7]\d\d\b|radeon hd/;
const HIGH = /rtx|gtx|geforce|quadro|radeon (rx|pro)|\brx \d{3,4}|arc\b|apple m\d|titan/;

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

function appleDevice(renderer: string): GpuInfo {
  const ua = navigator.userAgent;
  if (/iPhone|iPod/.test(ua)) return { tier: "mid", name: "iPhone", renderer, tiered: false };
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return { tier: "mid", name: "iPad", renderer, tiered: false };
  }
  return { tier: "high", name: "Mac", renderer, tiered: false };
}

function detect(): GpuInfo {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    const gl = (gl2 ?? canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return { tier: "low", name: null, renderer: null, tiered: true };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const renderer = library(raw, !!gl2);
    if (!raw) return { ...UNKNOWN, renderer };
    const key = raw.toLowerCase();
    if (key.trim() === "apple gpu") return appleDevice(renderer);
    const tier: GpuTier = LOW.test(key) ? "low" : HIGH.test(key) ? "high" : "mid";
    return { tier, name: tidy(raw) || null, renderer, tiered: true };
  } catch {
    return UNKNOWN;
  }
}

const noop = () => () => {};
const readGpu = () => (gpu ??= detect());

export function useGpu(): GpuInfo {
  return useSyncExternalStore(noop, readGpu, () => UNKNOWN);
}

const BUDGET: Record<GpuTier, [number, number]> = {
  high: [9, 14],
  mid: [4, 8],
  low: [1.5, 4],
};

export const PERF_ICONS: Record<PerfStatus, string> = {
  good: "leaf",
  fine: "bolt",
  overloaded: "caution",
};

export type PerfCost =
  | "glassAll" | "glassBar" | "stars" | "video" | "gradient" | "drift" | "grain"
  | "prsm" | "prsmLight" | "prsmMusic";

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

  const costs: [PerfCost, number][] = [];
  if (!lite) {
    if (glass === "hubar") costs.push(["glassBar", 1]);
    if (glass === "all") costs.push(["glassAll", 3]);
    if (stars) costs.push(["stars", 1 + starRate * 0.5]);
    if (resolveMedia(avail, mediaOn, media) === "video") costs.push(["video", 2]);
    if (backdrop === "gradient" && gradient !== "none") {
      costs.push(["gradient", 1]);
      // A drifting wash is redrawn every frame, and more of it per second the
      // faster it goes: 1 at the default speed, up to 1.5 at the fastest.
      if (gradient !== "linear" && drift) costs.push(["drift", 0.75 + 0.25 * driftSpeed]);
      // Grain is a blended layer over the whole field. Light grain is nearly
      // free; it starts to count past about two thirds and reaches 1 at full.
      const grainCost = (grain - 50) / 50;
      if (grainCost >= 0.3) costs.push(["grain", grainCost]);
    }
    if (backdrop === "luminated") {
      costs.push(["prsm", 2]);
      if (prsmStyle === "cursor" || prsmWave) costs.push(["prsmLight", 1]);
      if (prsmMusic) costs.push(["prsmMusic", 2]);
    }
  }
  costs.sort((a, b) => b[1] - a[1]);

  const load = costs.reduce((sum, [, c]) => sum + c, 0);
  const [good, fine] = BUDGET[info.tier];
  const status: PerfStatus = load <= good ? "good" : load <= fine ? "fine" : "overloaded";

  let over = load - good;
  const items = costs.map(([key, cost]) => {
    const suggested = over > 0;
    if (suggested) over -= cost;
    return { key, cost, suggested };
  });

  return { status, gpu: info, lite, load, good, fine, items };
}

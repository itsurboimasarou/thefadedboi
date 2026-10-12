import { useSyncExternalStore } from "react";
import { useRouter } from "next/router";
import { useGlass } from "@/components/controls/GlassMode";
import { useLiteMode } from "@/components/controls/LiteMode";
import { useStars, useStarRate } from "@/components/controls/StarMode";
import { useAccentBgMotion, useGradientChoice } from "@/components/controls/AccentBackground";
import { useIllumMusic, useIllumStyle, useIllumWave } from "@/components/controls/Illuminate";
import {
  resolveMedia,
  useBackdropAvailability,
  useBackdropChoice,
  useBackdropMedia,
  useMediaBackdrop,
} from "./backdrop";
import { useMusicPlayback } from "./musicState";

export type PerfStatus = "good" | "fine" | "overloaded";
export type GpuTier = "high" | "mid" | "low";

export interface GpuInfo {
  tier: GpuTier;
  name: string | null;
  renderer: string | null;
}

const UNKNOWN: GpuInfo = { tier: "mid", name: null, renderer: null };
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
  if (/iPhone|iPod/.test(ua)) return { tier: "mid", name: "iPhone", renderer };
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return { tier: "mid", name: "iPad", renderer };
  }
  return { tier: "high", name: "Mac", renderer };
}

function detect(): GpuInfo {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    const gl = (gl2 ?? canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return { tier: "low", name: null, renderer: null };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const renderer = library(raw, !!gl2);
    if (!raw) return { ...UNKNOWN, renderer };
    const key = raw.toLowerCase();
    if (key.trim() === "apple gpu") return appleDevice(renderer);
    const tier: GpuTier = LOW.test(key) ? "low" : HIGH.test(key) ? "high" : "mid";
    return { tier, name: tidy(raw) || null, renderer };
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
  | "glassAll" | "glassBar" | "stars" | "video" | "gradient" | "drift"
  | "illum" | "illumLight" | "illumMusic";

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
  const illumStyle = useIllumStyle();
  const illumWave = useIllumWave();
  const illumMusic = useIllumMusic();
  const playing = useMusicPlayback().nowPlaying.playing;
  const avail = useBackdropAvailability();
  const mediaOn = useMediaBackdrop();
  const media = useBackdropMedia();
  const home = useRouter().pathname === "/";
  const shown = home ? resolveMedia(avail, mediaOn, media) : null;

  const costs: [PerfCost, number][] = [];
  if (!lite) {
    if (glass === "hubar") costs.push(["glassBar", 1]);
    if (glass === "all") costs.push(["glassAll", 3]);
    if (stars && !shown) costs.push(["stars", 1 + starRate * 0.5]);
    if (shown === "video") costs.push(["video", 2]);
    if (!shown && backdrop === "gradient" && gradient !== "none") {
      costs.push(["gradient", 1]);
      if (gradient !== "linear" && drift) costs.push(["drift", 1]);
    }
    if (!shown && backdrop === "illuminated") {
      costs.push(["illum", 2]);
      if (illumStyle === "cursor" || illumWave) costs.push(["illumLight", 1]);
      if (illumMusic && playing) costs.push(["illumMusic", 2]);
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

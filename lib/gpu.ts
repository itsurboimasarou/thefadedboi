import { useSyncExternalStore } from "react";

export type GpuTier = "high" | "mid" | "low";

export interface GpuInfo {
  tier: GpuTier;
  name: string | null;
  renderer: string | null;
  tiered: boolean;
  unmeasured?: "intelMac" | "software" | "firefox";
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
    const isFirefox = /Firefox\//i.test(navigator.userAgent);
    const ext = isFirefox ? null : gl.getExtension("WEBGL_debug_renderer_info");
    const reported = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    const generalized = isFirefox || /,\s*or similar\s*$/i.test(reported);
    const raw = reported.replace(/,\s*or similar\s*$/i, "");
    const appleSilicon = !!(gl.getExtension("WEBGL_compressed_texture_astc") || gl.getExtension("WEBGL_compressed_texture_etc"));
    if (!isFirefox) gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.width = 0;
    canvas.height = 0;
    const renderer = library(raw, !!gl2);
    if (!raw) return { ...UNKNOWN, renderer };
    const key = raw.toLowerCase();
    if (key.trim() === "apple gpu") return appleDevice(renderer, appleSilicon);
    if (SOFTWARE.test(key)) return { tier: "low", name: tidy(raw) || null, renderer, tiered: false, unmeasured: "software" };
    const tier: GpuTier = appleA(key) ?? (LOW.some((r) => r.test(key)) ? "low" : ENTRY.test(key) ? "mid" : HIGH.test(key) || MOBILE_HIGH.test(key) ? "high" : "mid");
    const apple = raw.match(/Apple [AM]\d+[XZ]?(?: (?:Pro|Max|Ultra|Bionic))?/);
    const name = apple ? apple[0] : tidy(raw) || null;
    if (generalized) return { tier, name, renderer, tiered: false, unmeasured: "firefox", generalized: true };
    return { tier, name, renderer, tiered: true };
  } catch {
    return UNKNOWN;
  }
}

/** True when the browser masks or omits the real GPU, disabling hardware-based measurement and recommendations. */
export const gpuHiddenByBrowser = (g: GpuInfo): boolean =>
  g.unmeasured === "firefox" || g.unmeasured === "intelMac";

const noop = () => () => {};
/* Detected once: a WebGL context is made, read and thrown away. */
export const readGpu = (): GpuInfo => (gpu ??= detect());

export function useGpu(): GpuInfo {
  return useSyncExternalStore(noop, readGpu, () => UNKNOWN);
}

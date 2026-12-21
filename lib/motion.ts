import { useSyncExternalStore } from "react";
import { createSetting } from "./setting";
import { gpuHiddenByBrowser, readGpu, useGpu, type GpuInfo } from "./gpu";

export type MotionLevel = "fluid" | "balanced" | "basic";
export type MotionMode = MotionLevel | "off";

export const MOTION_LEVELS: readonly MotionLevel[] = ["fluid", "balanced", "basic"];
export const MOTION_KEY = "motion-level";

const isLevel = (v: unknown): v is MotionLevel => MOTION_LEVELS.includes(v as MotionLevel);

const chosen = createSetting<MotionLevel | null>({
  key: MOTION_KEY,
  event: "motion-level-change",
  fallback: null,
  parse: (raw) => (isLevel(raw) ? raw : null),
  serialize: (v) => v,
});
export const setMotionLevel = chosen.set;

type DeviceNavigator = Navigator & { deviceMemory?: number };

export function suggestMotion(gpu: GpuInfo): MotionLevel {
  const nav = navigator as DeviceNavigator;
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency || 8;
  if (gpu.unmeasured === "software" || memory <= 2 || cores <= 2) return "basic";
  if (!gpu.tiered && !gpu.unmeasured) return "fluid";
  const desk = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (gpuHiddenByBrowser(gpu)) return desk ? "fluid" : "balanced";
  const level: MotionLevel =
    gpu.tier === "high" ? "fluid" : gpu.tier === "mid" ? (desk ? "fluid" : "balanced") : desk ? "balanced" : "basic";
  return level === "fluid" && (memory <= 4 || cores <= 4) ? "balanced" : level;
}

let suggested: MotionLevel | null = null;
export const suggestedMotion = (): MotionLevel => (suggested ??= suggestMotion(readGpu()));

export function motionMode(): MotionMode {
  if (typeof window === "undefined") return "off";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  if (document.documentElement.classList.contains("lite-mode")) return "off";
  return chosen.get() ?? suggestedMotion();
}

const noop = () => () => {};

export function useMotionLevel(): { level: MotionLevel; suggested: MotionLevel | null; stored: MotionLevel | null } {
  const stored = chosen.use();
  const gpu = useGpu();
  const guess = useSyncExternalStore(noop, suggestedMotion, () => "fluid" as MotionLevel);
  return { level: stored ?? guess, suggested: gpuHiddenByBrowser(gpu) ? null : guess, stored };
}

function reflectMotion() {
  document.documentElement.dataset.motionLevel = motionMode();
}

if (typeof window !== "undefined") {
  window.addEventListener("motion-level-change", reflectMotion);
  window.addEventListener("lite-mode-change", reflectMotion);
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", reflectMotion);
  if (chosen.get() !== null || document.documentElement.classList.contains("lite-mode")) reflectMotion();
  else {
    const warm = () => {
      void suggestedMotion();
      reflectMotion();
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2000);
  }
}

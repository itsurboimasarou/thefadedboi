import { useGlass } from "@/components/controls/GlassMode";
import { useLiteMode } from "@/components/controls/LiteMode";
import { skyAllowed, useStars, useStarRate } from "@/components/controls/StarMode";
import {
  useAccentBgMotion,
  useDriftSpeed,
  useGradientChoice,
  useGrain,
} from "@/components/controls/AccentBackground";
import { usePrsmMusic, usePrsmStyle, usePrsmWave } from "@/components/controls/Luminated";
import { useFlowMotion, useFlowMusic, useFlowStyle } from "@/components/themes/elegant/flow-settings";
import { useGpu, type GpuInfo, type GpuTier } from "./gpu";
import { useLook } from "./look";
import { findTheme } from "./configs/themes.config";
import { createSetting } from "./setting";
import {
  resolveMedia,
  useBackdropAvailability,
  useBackdropChoice,
  useBackdropMedia,
  useMediaBackdrop,
} from "./backdrop";

export { gpuHiddenByBrowser, readGpu, useGpu, type GpuInfo, type GpuTier } from "./gpu";

export const PERF_DIALOG_EVT = "perf-dialog-open";

export function openPerfDialog() {
  window.dispatchEvent(new CustomEvent(PERF_DIALOG_EVT));
}

export type PerfStatus = "good" | "fine" | "overloaded" | "unmeasured" | "off";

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
    if (look !== "cyber") {
      if (glass === "hubar") costs.push(["glassBar", 1]);
      if (glass === "all") costs.push(["glassAll", 3]);
    }
    if (stars && skyAllowed(findTheme(look))) costs.push(["stars", 1 + starRate * 0.5]);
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
  const status: PerfStatus = info.unmeasured ? "unmeasured" : !measure ? "off" : load <= good ? "good" : load <= fine ? "fine" : "overloaded";

  let over = load - good;
  const items = costs.map(([key, cost]) => {
    const suggested = over > 0;
    if (suggested) over -= cost;
    return { key, cost, suggested };
  });

  return { status, gpu: info, lite, load, good, fine, items };
}

import { createSetting } from "@/lib/setting";

export type FlowStyle = "1" | "2";

const STYLE_KEY = "elegant-flow";
const MOTION_KEY = "elegant-flow-motion";
const MUSIC_KEY = "elegant-flow-music";
export const FLOW_KEYS = [STYLE_KEY, MOTION_KEY, MUSIC_KEY];

const root = () => document.documentElement;

export const styleSetting = createSetting<FlowStyle>({
  key: STYLE_KEY,
  event: "elegant-flow-change",
  fallback: "2",
  parse: (raw) => (raw === "1" ? "1" : "2"),
  apply: (v) => { root().dataset.elFlow = v; },
});

export const motionSetting = createSetting<boolean>({
  key: MOTION_KEY,
  event: "elegant-flow-motion-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
  apply: (v) => root().classList.toggle("el-flow-still", !v),
});

export const musicSetting = createSetting<boolean>({
  key: MUSIC_KEY,
  event: "elegant-flow-music-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
});

export const useFlowStyle = styleSetting.use;
export const useFlowMotion = motionSetting.use;
export const useFlowMusic = musicSetting.use;

export const flowInit = `try{var ef=localStorage.getItem(${JSON.stringify(STYLE_KEY)});document.documentElement.dataset.elFlow=ef==="1"?"1":"2";if(localStorage.getItem(${JSON.stringify(MOTION_KEY)})==="0")document.documentElement.classList.add("el-flow-still");}catch(e){}`;

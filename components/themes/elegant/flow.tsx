import { useEffect, useRef } from "react";
import SetSelect, { type SelectOption } from "@/components/controls/SetSelect";
import { useLiteMode } from "@/components/controls/LiteMode";
import { createSetting } from "@/lib/setting";
import { useLook } from "@/lib/look";
import { useLocalized, type Localized } from "@/lib/i18n";
import { getAnalyser } from "@/lib/musicAnalyser";
import { useMusicPlayback } from "@/lib/musicState";
import { drawBand, drawGlow, inkFor, Linius, RIPPLE_MS, SOFT_SCALE, type Ripple } from "./flow-draw";

export type FlowStyle = "1" | "2";

const STYLE_KEY = "elegant-flow";
const MOTION_KEY = "elegant-flow-motion";
const MUSIC_KEY = "elegant-flow-music";
export const FLOW_KEYS = [STYLE_KEY, MOTION_KEY, MUSIC_KEY];

const root = () => document.documentElement;

const styleSetting = createSetting<FlowStyle>({
  key: STYLE_KEY,
  event: "elegant-flow-change",
  fallback: "2",
  parse: (raw) => (raw === "1" ? "1" : "2"),
  apply: (v) => { root().dataset.elFlow = v; },
});

const motionSetting = createSetting<boolean>({
  key: MOTION_KEY,
  event: "elegant-flow-motion-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
  apply: (v) => root().classList.toggle("el-flow-still", !v),
});

const musicSetting = createSetting<boolean>({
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

const ui: Localized<{ style: string; style1: string; style2: string; motion: string; music: string; motionNote: string }> = {
  en: {
    style: "Flow style",
    style1: "Omnious",
    style2: "Linius",
    motion: "Flow animation",
    music: "Beat sync",
    motionNote: "While animating, Linius's lines scatter into dots around your cursor, and ripple into dots on the beat when music plays.",
  },
  vi: {
    style: "Kiểu dòng chảy",
    style1: "Omnious",
    style2: "Linius",
    motion: "Chuyển động dòng chảy",
    music: "Theo nhịp nhạc",
    motionNote: "Khi đang chuyển động, các đường kẻ của Linius tản thành chấm quanh con trỏ, và gợn thành chấm theo nhịp khi phát nhạc.",
  },
};

export function FlowControls() {
  const t = useLocalized(ui);
  const style = useFlowStyle();
  const motion = useFlowMotion();
  const music = useFlowMusic();
  const lite = useLiteMode();
  const linius = style === "2";
  const musicOff = lite || !motion;
  const options: SelectOption<FlowStyle>[] = [
    { key: "1", label: t.style1 },
    { key: "2", label: t.style2 },
  ];
  return (
    <>
      <div className="cz-sub">
        <span className="cz-pair-name">{t.style}</span>
        <SetSelect value={style} options={options} onPick={styleSetting.set} label={t.style} />
      </div>
      <div className="cz-row">
        <span className="cz-pair-name">{t.motion}</span>
        <button
          type="button"
          role="switch"
          aria-checked={lite ? false : motion}
          aria-label={t.motion}
          className="theme-switch lite-switch"
          disabled={lite}
          onClick={() => motionSetting.set(!motion)}
        >
          <span className="knob" aria-hidden="true" />
        </button>
      </div>
      {linius && (
        <div className="cz-row">
          <span className="cz-pair-name">{t.music}</span>
          <button
            type="button"
            role="switch"
            aria-checked={musicOff ? false : music}
            aria-label={t.music}
            className="theme-switch lite-switch"
            disabled={musicOff}
            onClick={() => musicSetting.set(!music)}
          >
            <span className="knob" aria-hidden="true" />
          </button>
        </div>
      )}
      {linius && <p className="cz-note cz-note--foot">{t.motionNote}</p>}
    </>
  );
}

const SPRING = 220;
const DAMP = 20;
const KICK_GAP_MS = 200;
const MAX_RIPPLES = 4;

const isLight = () => document.documentElement.dataset.theme === "light";
const shown = (root: HTMLElement) => {
  const b = root.dataset.backdrop;
  return (b === "none" || b === "gradient") && !root.classList.contains("accent-bg") && !root.classList.contains("has-bg-video");
};
const px = (v: number) => Math.max(1, Math.round(v));

function watch(el: HTMLElement, paint: () => void) {
  paint();
  const ro = new ResizeObserver(paint);
  ro.observe(el);
  const mo = new MutationObserver(paint);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    ro.disconnect();
    mo.disconnect();
  };
}

export default function ElegantFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const linesRef = useRef<HTMLCanvasElement>(null);
  const liniusRef = useRef<Linius | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const look = useLook();
  const style = useFlowStyle();
  const motion = useFlowMotion();
  const sync = useFlowMusic();
  const lite = useLiteMode();
  const playing = useMusicPlayback().nowPlaying.playing;
  const on = look === "elegant";
  const animate = motion && !lite;

  useEffect(() => {
    const el = ref.current;
    const canvas = (style === "1" ? bandRef : glowRef).current;
    if (!on || !el || !canvas) return;
    return watch(el, () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const ink = inkFor(isLight());
      if (style === "1") {
        canvas.width = px(w * 1.24 * SOFT_SCALE);
        canvas.height = px(h * 1.24 * SOFT_SCALE);
        drawBand(canvas, ink, 34 * SOFT_SCALE);
      } else {
        canvas.width = px(w * SOFT_SCALE);
        canvas.height = px(h * SOFT_SCALE);
        drawGlow(canvas, ink, window.innerHeight * SOFT_SCALE);
      }
    });
  }, [on, style]);

  useEffect(() => {
    const el = ref.current;
    const canvas = linesRef.current;
    const ctx = canvas?.getContext("2d");
    if (!on || style !== "2" || !el || !canvas || !ctx) return;
    const root = document.documentElement;
    const lines = new Linius(ctx);
    liniusRef.current = lines;
    let ink = inkFor(isLight());
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = px(w * dpr);
      canvas.height = px(h * dpr);
      lines.resize(w, h, window.innerHeight, dpr);
      ink = inkFor(isLight());
      lines.paint(ink);
    };

    if (!animate) {
      const stop = watch(el, () => {
        fit();
        lines.draw(null, null, [], 0, ink);
      });
      return () => {
        stop();
        liniusRef.current = null;
      };
    }

    const stop = watch(el, fit);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cursor = { x: 0, y: 0, s: 0 };
    let present = false;
    let movedAt = 0;
    let v = 0;
    let last = 0;
    let odd = false;
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!shown(root)) return;
      v += (SPRING * ((present ? 1 : 0) - cursor.s) - DAMP * v) * dt;
      cursor.s += v * dt;
      if (!present && cursor.s < 0.002 && Math.abs(v) < 0.01) cursor.s = v = 0;
      const ripples = ripplesRef.current.filter((r) => now - r.born < RIPPLE_MS);
      ripplesRef.current = ripples;
      const settled = Math.abs(v) < 0.01 && (cursor.s === 0 || now - movedAt > 150);
      odd = !odd;
      if (settled && !ripples.length && odd) return;
      lines.draw(now, cursor.s > 0 ? cursor : null, ripples, now, ink);
    };
    raf = requestAnimationFrame(frame);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced.matches) return;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      movedAt = performance.now();
      present = true;
    };
    const leave = () => {
      present = false;
    };
    if (hover) {
      window.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", leave);
      window.addEventListener("blur", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      stop();
      window.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      liniusRef.current = null;
    };
  }, [on, style, animate]);

  useEffect(() => {
    if (!on || style !== "2" || !animate || !sync || !playing) return;
    const analyser = getAnalyser();
    if (!analyser) return;
    const root = document.documentElement;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    const range = analyser.maxDecibels - analyser.minDecibels;
    let prev = -1;
    let fluxAvg = 0;
    let lastKick = 0;
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!shown(root)) return;
      analyser.getByteFrequencyData(bins);
      const audio = document.querySelector<HTMLAudioElement>("#music-player audio");
      const volume = audio && !audio.muted ? audio.volume : 1;
      const lift = Math.min(40, -20 * Math.log10(Math.max(volume, 0.01))) / range;
      const level = (i: number) => {
        const raw = bins[i] / 255;
        return raw <= 0 ? 0 : Math.max(0, (Math.min(1, raw + lift) - 0.25) / 0.75);
      };
      const bass = (level(0) + level(1)) / 2;
      if (prev < 0) prev = bass;
      const flux = Math.max(0, bass - prev);
      prev = bass;
      if (bass > 0.25 && flux > Math.max(0.05, fluxAvg * 2.5) && now - lastKick > KICK_GAP_MS) {
        lastKick = now;
        const at = liniusRef.current?.pickOrigin();
        if (at) {
          const list = ripplesRef.current;
          list.push({ x: at[0], y: at[1], born: now, amp: Math.min(1, 0.55 + bass * 0.5) });
          if (list.length > MAX_RIPPLES) list.shift();
        }
      }
      fluxAvg += (flux - fluxAvg) * 0.05;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [on, style, animate, sync, playing]);

  return (
    <div ref={ref} className="el-flow" aria-hidden="true">
      <canvas ref={bandRef} className="el-band" />
      <canvas ref={glowRef} className="el-glow" />
      <canvas ref={linesRef} className="el-lines" />
    </div>
  );
}

export function FlowPreview() {
  const ref = useRef<HTMLCanvasElement>(null);
  const style = useFlowStyle();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return watch(canvas, () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const ink = inkFor(isLight());
      canvas.width = px(w * dpr);
      canvas.height = px(h * dpr);
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (style === "1") {
        const band = document.createElement("canvas");
        band.width = px(w * 1.2 * dpr);
        band.height = px(h * 1.8 * dpr);
        drawBand(band, ink, 8 * dpr);
        ctx.drawImage(band, -0.1 * w * dpr, -0.4 * h * dpr);
        return;
      }
      const lines = new Linius(ctx);
      lines.resize(w, h, h, dpr);
      lines.paint(ink);
      lines.draw(null, null, [], 0, ink);
      const glow = document.createElement("canvas");
      glow.width = canvas.width;
      glow.height = canvas.height;
      drawGlow(glow, ink, h * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-over";
      ctx.drawImage(glow, 0, 0);
      ctx.globalCompositeOperation = "source-over";
    });
  }, [style]);
  return <canvas ref={ref} className="el-preview" />;
}

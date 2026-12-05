import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { useBackdropChoice } from "@/lib/backdrop";
import { useLiteMode } from "../controls/LiteMode";
import { getAccent, getAccentSet } from "../controls/AccentSwitch";
import { getThemeAccent } from "@/lib/look";
import {
  usePrsmDim,
  usePrsmFollow,
  usePrsmLight,
  usePrsmPulse,
  usePrsmSize,
  usePrsmMusic,
  usePrsmMusicColor,
  usePrsmMusicDir,
  usePrsmSens,
  usePrsmMusicStyle,
  usePrsmShape,
  usePrsmStyle,
  usePrsmWave,
  usePrsmWaveDir,
  type PrsmShape,
} from "../controls/Luminated";
import { getAnalyser } from "@/lib/musicAnalyser";
import { useMusicPlayback } from "@/lib/musicState";

const W = 96;
const H = 83;
const INSET = 0.88;
const CORNER = 0.16;

type Point = [number, number];
type Shape = Point[];

function corners(shape: Shape): [Point, Point, Point][] {
  const n = shape.length;
  let cx = 0;
  let cy = 0;
  for (const [x, y] of shape) {
    cx += x / n;
    cy += y / n;
  }
  const v = shape.map(([x, y]) => [cx + (x - cx) * INSET, cy + (y - cy) * INSET] as Point);
  return v.map((p, i) => {
    const prev = v[(i + n - 1) % n];
    const next = v[(i + 1) % n];
    const toward = (q: Point): Point => [p[0] + (q[0] - p[0]) * CORNER, p[1] + (q[1] - p[1]) * CORNER];
    return [toward(prev), p, toward(next)];
  });
}

const up = (x: number, y: number): Shape => [[x, y + H], [x + W, y + H], [x + W / 2, y]];
const down = (x: number, y: number): Shape => [[x + W / 2, y], [x + (W * 3) / 2, y], [x + W, y + H]];
const rhombus = (x: number, y: number): Shape => [
  [x, y + H], [x + W, y + H], [x + (W * 3) / 2, y], [x + W / 2, y],
];

const diamond = (x: number, y: number): Shape => [
  [x + W / 2, y], [x + W, y + H], [x + W / 2, y + H * 2], [x, y + H],
];

const at = (shape: PrsmShape, x: number, y: number): Shape[] =>
  shape === "rhombus" ? [rhombus(x, y)]
  : shape === "diamond" ? [diamond(x, y)]
  : [up(x, y), down(x, y)];

const rowShift = (r: number) => (r % 2 ? W / 2 : 0);

function svgPath(shape: Shape) {
  const c = corners(shape);
  const n = (v: number) => Math.round(v * 100) / 100;
  return (
    c.map(([a, p, b], i) => `${i ? "L" : "M"}${n(a[0])} ${n(a[1])}Q${n(p[0])} ${n(p[1])} ${n(b[0])} ${n(b[1])}`).join("") + "Z"
  );
}

function buildTile(shape: PrsmShape) {
  const shapes: Shape[] = [];
  for (let r = -1; r <= 1; r++) {
    for (let k = -2; k <= 1; k++) shapes.push(...at(shape, k * W + rowShift(r), r * H));
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H * 2}" viewBox="0 0 ${W} ${H * 2}">` +
    `<path d="${shapes.map(svgPath).join("")}" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function trace(ctx: CanvasRenderingContext2D, shape: Shape) {
  const c = corners(shape);
  ctx.beginPath();
  c.forEach(([a, p, b], i) => {
    if (i) ctx.lineTo(a[0], a[1]);
    else ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  });
  ctx.closePath();
}

const DROP_AREA = 1440 * 900;

const FLOOR = 0.25;
const STRENGTH = 1.4;

const BLOBS = [
  { cls: "prsm-blob", ease: 0.14 },
  { cls: "prsm-blob prsm-blob--trail", ease: 0.05 },
];

interface Cell {
  shape: Shape;
  cx: number;
  cy: number;
  seed: number;
  hue: string;
}

export default function LuminatedBackdrop() {
  const active = useBackdropChoice() === "luminated";
  return active ? <LuminatedBackdropInner /> : null;
}

function LuminatedBackdropInner() {
  const style = usePrsmStyle();
  const shape = usePrsmShape();
  const wave = usePrsmWave();
  const waveDir = usePrsmWaveDir();
  const dim = usePrsmDim();
  const light = usePrsmLight();
  const pulse = usePrsmPulse();
  const follow = usePrsmFollow();
  const size = usePrsmSize();
  const blobList = follow === "static" ? BLOBS.slice(0, 1) : BLOBS;
  const musicStyle = usePrsmMusicStyle();
  const musicDir = usePrsmMusicDir();
  const musicColor = usePrsmMusicColor();
  const sens = usePrsmSens();
  const live = useRef({ musicStyle, musicDir, musicColor, sens });
  live.current = { musicStyle, musicDir, musicColor, sens };
  const musicOn = usePrsmMusic();
  const lite = useLiteMode();
  const { nowPlaying } = useMusicPlayback();
  const playing = nowPlaying.playing;

  const rootRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const track = (e: PointerEvent) => {
      if (e.pointerType !== "touch") pointer.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tile = useMemo(() => buildTile(shape), [shape]);

  const followCursor = style === "cursor" && !lite;
  const followMusic = musicOn && playing && !lite;

  useEffect(() => {
    if (!followCursor && !followMusic) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const html = document.documentElement;
    const blobs = Array.from(root.querySelectorAll<HTMLElement>(".prsm-blob"));
    const ctx = canvas.getContext("2d");
    const analyser = followMusic ? getAnalyser() : null;
    const bins = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    let width = 0;
    let height = 0;
    let cells: Cell[] = [];
    let dropScale = 1;
    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = width;
      canvas.height = height;
      dropScale = Math.min(1.4, Math.max(0.2, (width * height) / DROP_AREA));
      cells = [];
      for (let r = -1; r * H < height; r++) {
        const shift = rowShift(r);
        for (let x = shift - W * 2; x < width + W; x += W) {
          for (const s of at(shape, x, r * H)) {
            let cx = 0;
            let cy = 0;
            for (const [px, py] of s) {
              cx += px / s.length;
              cy += py / s.length;
            }
            if (cx <= -W / 2 || cx >= width + W / 2 || cy <= -H / 2) continue;
            const seed = Math.random();
            cells.push({ shape: s, cx, cy, seed, hue: `hsl(${Math.round(seed * 360)} 95% 50%)` });
          }
        }
      }
    };
    resize();

    const fine = window.matchMedia("(pointer: fine)").matches;
    const seen = pointer.current;
    let moved = !!seen;
    let tx = seen ? seen.x : width / 2;
    let ty = seen ? seen.y : height * 0.4;
    const pos = blobs.map(() => ({ x: tx, y: ty }));
    for (const el of blobs) el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      moved = true;
      tx = e.clientX;
      ty = e.clientY;
    };

    let accent = "";
    let palette: string[] = [];
    let paletteAge = 0;
    const refreshColors = () => {
      const set = getAccentSet();
      const key = getAccent();
      const current = set.colors.find((c) => c.key === key) ?? set.colors[0];
      const own = getThemeAccent();
      accent = own
        ? (own[html.dataset.theme === "light" ? "light" : "dark"] ?? own.dark).accent
        : current ? current.light.accent : getComputedStyle(canvas).color;
      palette = set.colors.map((c) => c.light.accent);
    };
    let fill = "";
    const paint = (cell: Cell, alpha: number) => {
      if (!ctx) return;
      const mode = live.current.musicColor;
      const color =
        mode === "rainbow" ? cell.hue
        : mode === "set" && palette.length ? palette[Math.floor(cell.seed * palette.length)]
        : accent;
      if (color !== fill) {
        fill = color;
        ctx.fillStyle = color;
      }
      ctx.globalAlpha = Math.min(1, alpha * STRENGTH);
      trace(ctx, cell.shape);
      ctx.fill();
    };

    const drawSpectrum = (level: (i: number) => number, count: number) => {
      const dir = live.current.musicDir;
      const sideways = dir === "left" || dir === "right";
      const span = sideways ? height : width;
      const depth = sideways ? width : height;
      const step = sideways ? H / 2 : W / 2;
      const n = Math.ceil(span / step) + 1;
      const bars = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const off = Math.abs(i - n / 2) / (n / 2);
        bars[i] = level(1 + Math.floor(Math.pow(off, 1.5) * count * 0.62));
      }
      const deep = depth / (sideways ? W / 2 : H);
      for (const cell of cells) {
        const i = Math.floor((sideways ? cell.cy : cell.cx) / step);
        if (i < 0 || i >= n) continue;
        const along = sideways ? cell.cx : cell.cy;
        const from = (dir === "left" || dir === "top" ? along : depth - along) / depth;
        const reach = (bars[i] * 0.8 - from) * deep;
        if (reach <= 0) continue;
        paint(cell, Math.min(1, reach) * (0.3 + 0.7 * bars[i]));
      }
    };

    let pulses: { x: number; y: number; r: number; a: number; born: number; life: number }[] = [];
    let bassAvg = 0;
    let lastKick = 0;
    const spawn = (now: number, r: number, a: number, life: number) => {
      if (pulses.length >= 18 || !cells.length) return;
      let cell = cells[0];
      for (let i = 0; i < 6; i++) {
        cell = cells[Math.floor(Math.random() * cells.length)];
        if (cell.cx >= 0 && cell.cx <= width && cell.cy >= 0 && cell.cy <= height) break;
      }
      pulses.push({ x: cell.cx, y: cell.cy, r: r * dropScale, a, born: now, life });
    };
    const drawFree = (level: (i: number) => number, count: number, now: number) => {
      const bass = (level(1) + level(2) + level(3)) / 3;
      let mids = 0;
      const top = Math.floor(count * 0.6);
      for (let i = 4; i < top; i++) mids += level(i);
      mids /= Math.max(1, top - 4);

      if (bass > 0.3 && bass > bassAvg * 1.18 && now - lastKick > 150) {
        lastKick = now;
        const hits = 2 + Math.floor(bass * 3);
        for (let i = 0; i < hits; i++) spawn(now, W * (1.6 + Math.random() * 2.2), 0.55 + 0.45 * bass, 520 + Math.random() * 380);
      }
      bassAvg += (bass - bassAvg) * 0.08;
      if (Math.random() < mids * 0.45) spawn(now, W * (0.7 + Math.random() * 0.9), 0.4 + 0.5 * mids, 320 + Math.random() * 260);

      pulses = pulses.filter((p) => now - p.born < p.life);
      if (!pulses.length) return;
      const alive = pulses.map((p) => {
        const age = (now - p.born) / p.life;
        // In fast, out slow.
        return { p, gain: p.a * Math.min(1, age * 8) * Math.pow(1 - age, 1.6) };
      });
      for (const cell of cells) {
        let alpha = 0;
        for (const { p, gain } of alive) {
          const dx = cell.cx - p.x;
          const dy = cell.cy - p.y;
          const d2 = dx * dx + dy * dy;
          const r2 = p.r * p.r;
          if (d2 >= r2) continue;
          alpha = Math.max(alpha, gain * (1 - d2 / r2));
        }
        if (alpha < 0.012) continue;
        paint(cell, Math.min(1, alpha));
      }
    };

    const drawFills = (now: number) => {
      if (!ctx || !analyser || !bins) return;
      analyser.getByteFrequencyData(bins);
      const audio = document.querySelector<HTMLAudioElement>("#music-player audio");
      const volume = audio && !audio.muted ? audio.volume : 1;
      const range = analyser.maxDecibels - analyser.minDecibels;
      const lift = Math.min(40, -20 * Math.log10(Math.max(volume, 0.01))) / range;
      const loud = 0.6 + 0.4 * Math.sqrt(volume);
      const gain = Math.pow(2, (live.current.sens - 50) / 25);
      const level = (i: number) => {
        const raw = bins[Math.min(bins.length - 1, i)] / 255;
        if (raw <= 0) return 0;
        const x = Math.max(0, (Math.min(1, raw + lift) - FLOOR) / (1 - FLOOR));
        return Math.min(1, Math.pow(x, 1.4) * loud * gain);
      };

      if (now - paletteAge > 1000) {
        paletteAge = now;
        refreshColors();
      }
      ctx.clearRect(0, 0, width, height);
      fill = "";
      if (live.current.musicStyle === "spectrum") drawSpectrum(level, bins.length);
      else drawFree(level, bins.length, now);
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (html.classList.contains("has-bg-video")) return;
      if (followCursor) {
        if (!fine || !moved) {
          const t = now / 1000;
          tx = width * (0.5 + 0.32 * Math.sin(t * 0.21));
          ty = height * (0.45 + 0.28 * Math.sin(t * 0.33 + 1.3));
        }
        blobs.forEach((el, i) => {
          const p = pos[i];
          const ease = follow === "static" ? 1 : BLOBS[i]?.ease ?? 0.1;
          const nx = p.x + (tx - p.x) * ease;
          const ny = p.y + (ty - p.y) * ease;
          if (Math.abs(nx - p.x) < 0.05 && Math.abs(ny - p.y) < 0.05 && el.style.transform) return;
          p.x = nx;
          p.y = ny;
          el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
        });
      }
      if (followMusic) drawFills(now);
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      ctx?.clearRect(0, 0, width, height);
    };
  }, [followCursor, followMusic, follow, shape]);

  return (
    <div className="prsm" ref={rootRef} style={{ "--prsm-tile": tile, "--prsm-dim": dim / 100, "--prsm-light": light / 100, "--prsm-pulse": pulse / 100, "--prsm-size": size / 100 } as CSSProperties}>
      <canvas className="prsm-fill" ref={canvasRef} />
      <div className="prsm-dim" />
      <div className="prsm-lit">
        {style === "cursor" && !lite && blobList.map((b) => <span key={b.cls} className={b.cls} />)}
        {style === "gradient" && (
          <span className={`prsm-grad${wave && !lite ? ` prsm-grad--wave prsm-grad--${waveDir}` : ""}`} />
        )}
      </div>
    </div>
  );
}

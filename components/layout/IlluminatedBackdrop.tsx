import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { useBackdropChoice } from "@/lib/backdrop";
import { useLiteMode } from "../controls/LiteMode";
import {
  useIllumDim,
  useIllumLight,
  useIllumMusic,
  useIllumMusicDir,
  useIllumSens,
  useIllumMusicStyle,
  useIllumStyle,
  useIllumWave,
  useIllumWaveDir,
} from "../controls/Illuminate";
import { getAnalyser } from "@/lib/musicAnalyser";
import { useMusicPlayback } from "@/lib/musicState";

const W = 96;
const H = 83;
const INSET = 0.88;
const CORNER = 0.16;

type Point = [number, number];
type Triangle = [Point, Point, Point];

function corners(tri: Triangle): [Point, Point, Point][] {
  const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
  const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
  const v = tri.map(([x, y]) => [cx + (x - cx) * INSET, cy + (y - cy) * INSET] as Point);
  return v.map((p, i) => {
    const prev = v[(i + 2) % 3];
    const next = v[(i + 1) % 3];
    const toward = (q: Point): Point => [p[0] + (q[0] - p[0]) * CORNER, p[1] + (q[1] - p[1]) * CORNER];
    return [toward(prev), p, toward(next)];
  });
}

const up = (x: number, y: number): Triangle => [[x, y + H], [x + W, y + H], [x + W / 2, y]];
const down = (x: number, y: number): Triangle => [[x + W / 2, y], [x + (W * 3) / 2, y], [x + W, y + H]];

function svgPath(tri: Triangle) {
  const c = corners(tri);
  const n = (v: number) => Math.round(v * 100) / 100;
  return (
    c.map(([a, p, b], i) => `${i ? "L" : "M"}${n(a[0])} ${n(a[1])}Q${n(p[0])} ${n(p[1])} ${n(b[0])} ${n(b[1])}`).join("") + "Z"
  );
}

function buildTile() {
  const tris = [
    up(0, 0), down(0, 0), down(-W, 0),
    up(W / 2, H), up(-W / 2, H), down(-W / 2, H),
  ];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H * 2}" viewBox="0 0 ${W} ${H * 2}">` +
    `<path d="${tris.map(svgPath).join("")}" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function trace(ctx: CanvasRenderingContext2D, tri: Triangle) {
  const c = corners(tri);
  ctx.beginPath();
  c.forEach(([a, p, b], i) => {
    if (i) ctx.lineTo(a[0], a[1]);
    else ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  });
  ctx.closePath();
}

const FLOOR = 0.25;

const BLOBS = [
  { cls: "illum-blob", ease: 0.14 },
  { cls: "illum-blob illum-blob--trail", ease: 0.05 },
];

export default function IlluminatedBackdrop() {
  const active = useBackdropChoice() === "illuminated";
  const style = useIllumStyle();
  const wave = useIllumWave();
  const waveDir = useIllumWaveDir();
  const dim = useIllumDim();
  const light = useIllumLight();
  const musicStyleRef = useRef(useIllumMusicStyle());
  musicStyleRef.current = useIllumMusicStyle();
  const musicDirRef = useRef(useIllumMusicDir());
  musicDirRef.current = useIllumMusicDir();
  const sensRef = useRef(useIllumSens());
  sensRef.current = useIllumSens();
  const musicOn = useIllumMusic();
  const lite = useLiteMode();
  const { nowPlaying } = useMusicPlayback();
  const playing = nowPlaying.playing;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tile = useMemo(buildTile, []);

  const followCursor = active && style === "cursor" && !lite;
  const followMusic = active && musicOn && playing && !lite;

  useEffect(() => {
    if (!followCursor && !followMusic) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const html = document.documentElement;
    const blobs = Array.from(root.querySelectorAll<HTMLElement>(".illum-blob"));
    const ctx = canvas.getContext("2d");
    const analyser = followMusic ? getAnalyser() : null;
    const bins = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    let width = 0;
    let height = 0;
    let cells: { tri: Triangle; cx: number; cy: number }[] = [];
    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = width;
      canvas.height = height;
      cells = [];
      for (let r = 0; r * H < height; r++) {
        const shift = r % 2 ? W / 2 : 0;
        for (let x = shift - W; x < width + W; x += W) {
          for (const tri of [up(x, r * H), down(x, r * H)]) {
            const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
            const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
            if (cx > -W / 2 && cx < width + W / 2) cells.push({ tri, cx, cy });
          }
        }
      }
    };
    resize();

    const fine = window.matchMedia("(pointer: fine)").matches;
    let moved = false;
    let tx = width / 2;
    let ty = height * 0.4;
    const pos = blobs.map(() => ({ x: tx, y: ty }));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      moved = true;
      tx = e.clientX;
      ty = e.clientY;
    };

    const drawSpectrum = (level: (i: number) => number, count: number) => {
      if (!ctx) return;
      const dir = musicDirRef.current;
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
      for (const { tri, cx, cy } of cells) {
        const i = Math.floor((sideways ? cy : cx) / step);
        if (i < 0 || i >= n) continue;
        const along = sideways ? cx : cy;
        const from = (dir === "left" || dir === "top" ? along : depth - along) / depth;
        const reach = (bars[i] * 0.8 - from) * deep;
        if (reach <= 0) continue;
        ctx.globalAlpha = Math.min(1, reach) * (0.3 + 0.7 * bars[i]);
        trace(ctx, tri);
        ctx.fill();
      }
    };

    let pulses: { x: number; y: number; r: number; a: number; born: number; life: number }[] = [];
    let bassAvg = 0;
    let lastKick = 0;
    const spawn = (now: number, r: number, a: number, life: number) => {
      if (pulses.length >= 18) return;
      pulses.push({ x: Math.random() * width, y: Math.random() * height, r, a, born: now, life });
    };
    const drawFree = (level: (i: number) => number, count: number, now: number) => {
      if (!ctx) return;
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
      const live = pulses.map((p) => {
        const age = (now - p.born) / p.life;
        // In fast, out slow.
        return { p, gain: p.a * Math.min(1, age * 8) * Math.pow(1 - age, 1.6) };
      });
      for (const { tri, cx, cy } of cells) {
        let alpha = 0;
        for (const { p, gain } of live) {
          const dx = cx - p.x;
          const dy = cy - p.y;
          const d2 = dx * dx + dy * dy;
          const r2 = p.r * p.r;
          if (d2 >= r2) continue;
          const fall = 1 - d2 / r2;
          alpha = Math.max(alpha, gain * fall);
        }
        if (alpha < 0.012) continue;
        ctx.globalAlpha = Math.min(1, alpha);
        trace(ctx, tri);
        ctx.fill();
      }
    };

    const drawFills = (now: number) => {
      if (!ctx || !analyser || !bins) return;
      analyser.getByteFrequencyData(bins);
      const audio = document.querySelector<HTMLAudioElement>("#music-player audio");
      const volume = audio && !audio.muted ? audio.volume : 1;
      const range = analyser.maxDecibels - analyser.minDecibels;
      const lift = Math.min(40, -20 * Math.log10(Math.max(volume, 0.01))) / range;
      const follow = 0.6 + 0.4 * Math.sqrt(volume);
      const sens = Math.pow(2, (sensRef.current - 50) / 25);
      const level = (i: number) => {
        const raw = bins[Math.min(bins.length - 1, i)] / 255;
        if (raw <= 0) return 0;
        const x = Math.max(0, (Math.min(1, raw + lift) - FLOOR) / (1 - FLOOR));
        return Math.min(1, Math.pow(x, 1.4) * follow * sens);
      };

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      if (musicStyleRef.current === "spectrum") drawSpectrum(level, bins.length);
      else drawFree(level, bins.length, now);
      ctx.globalAlpha = 1;
      const bass = (level(1) + level(2) + level(3)) / 3;
      root.style.setProperty("--illum-beat", bass.toFixed(3));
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
          const ease = BLOBS[i]?.ease ?? 0.1;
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
      root.style.removeProperty("--illum-beat");
    };
  }, [followCursor, followMusic]);

  if (!active) return null;

  return (
    <div className="illum" ref={rootRef} style={{ "--illum-tile": tile, "--illum-dim": dim / 100, "--illum-light": light / 100 } as CSSProperties}>
      <canvas className="illum-fill" ref={canvasRef} />
      <div className="illum-dim" />
      <div className="illum-lit">
        {style === "cursor" ? (
          BLOBS.map((b) => <span key={b.cls} className={b.cls} />)
        ) : (
          <span className={`illum-grad${wave && !lite ? ` illum-grad--wave illum-grad--${waveDir}` : ""}`} />
        )}
      </div>
    </div>
  );
}

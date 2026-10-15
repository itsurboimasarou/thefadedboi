import { W, H, K_LIGHT, base, spread, bundle, dotAlpha } from "./flow-shape";

export interface Ink {
  color: string;
  k: number;
}
export const inkFor = (light: boolean): Ink => (light ? { color: "#121212", k: K_LIGHT } : { color: "#ffffff", k: 1 });

export const SOFT_SCALE = 0.5;

function blurred(dst: CanvasRenderingContext2D, src: HTMLCanvasElement, px: number) {
  if (typeof (dst as { filter?: unknown }).filter === "string") {
    dst.filter = `blur(${px}px)`;
    dst.drawImage(src, 0, 0);
    dst.filter = "none";
    return;
  }
  const off = src.width + px * 4;
  dst.shadowColor = "#000";
  dst.shadowBlur = px * 2;
  dst.shadowOffsetX = off;
  dst.drawImage(src, -off, 0);
  dst.shadowColor = "transparent";
}

function scratch(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const BAND = [
  [22, 20, 3, 14, 0.6], [16, 13, 11, 22, 0.5], [14, 10, 19, 30, 0.42], [13, 9, 27, 37, 0.34],
  [13, 8, 35, 43, 0.28], [13, 8, 43, 47, 0.24], [13, 8, 51, 49, 0.22], [13, 8, 59, 48, 0.22],
  [13, 8, 67, 46, 0.24], [13, 9, 75, 47, 0.27], [13, 10, 83, 52, 0.32], [14, 13, 90, 60, 0.4],
  [18, 20, 97, 70, 0.52],
] as const;

export function drawBand(canvas: HTMLCanvasElement, ink: Ink, blurPx: number) {
  const { width: w, height: h } = canvas;
  const src = scratch(w, h);
  const s = src.getContext("2d")!;
  for (const [rw, rh, x, y, a] of BAND) {
    s.save();
    s.translate((x / 100) * w, (y / 100) * h);
    s.scale((rw / 100) * w, (rh / 100) * h);
    const g = s.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, ink.color);
    g.addColorStop(0.72, `${ink.color}00`);
    s.globalAlpha = a;
    s.fillStyle = g;
    s.fillRect(-1, -1, 2, 2);
    s.restore();
  }
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  blurred(ctx, src, blurPx);
}

export function drawGlow(canvas: HTMLCanvasElement, ink: Ink, vh: number) {
  const { width: w, height: h } = canvas;
  const bw = Math.max(w, vh * 2);
  const sx = bw / W;
  const sy = h / H;
  const ox = (w - bw) / 2;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  const layer = (kk: number, pad: number, alpha: number, sigma: number) => {
    const src = scratch(w, h);
    const s = src.getContext("2d")!;
    s.beginPath();
    for (let u = -120; u <= W + 120; u += 20) s.lineTo(ox + u * sx, (base(u) - spread(u, 1.2) * kk - pad) * sy);
    for (let u = W + 120; u >= -120; u -= 20) s.lineTo(ox + u * sx, (base(u) + spread(u, 1.2) * kk + pad) * sy);
    s.closePath();
    s.fillStyle = ink.color;
    s.globalAlpha = alpha * ink.k;
    s.fill();
    blurred(ctx, src, sigma * sy);
  };
  layer(0.9, 150, 0.08, 80);
  layer(0.55, 26, 0.2, 34);
}

const SWAY = {
  a: { ms: 18000, from: [-0.05, 0.015, 0, 1.12], to: [0.04, -0.02, 0, 0.88] },
  b: { ms: 23000, from: [0.04, -0.01, -1.5, 0.9], to: [-0.05, 0.025, 1, 1.15] },
} as const;
const SPAN_V = 458;
const ORIGIN_V = 364;
const STEP_PX = 3;

export const REACH = 150;
const PUSH = 0.42;
const CORE = 0.55;
const DOT_GAP = 7;
const DOT_R = 1.3;
const LEVELS = 8;
const RIPPLE_SPEED = 0.42;
const RIPPLE_WIDTH = 84;
const RIPPLE_PUSH = 30;
export const RIPPLE_MS = 1700;
const RIPPLE_EDGE = RIPPLE_WIDTH * 1.25;
const DOT_MIN = 0.08;

export interface Cursor {
  x: number;
  y: number;
  s: number;
}
export interface Ripple {
  x: number;
  y: number;
  born: number;
  amp: number;
}

interface Line {
  key: "a" | "b";
  t: number;
  dx: Float32Array;
  dy: Float32Array;
}
interface Bundle {
  img: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Pose {
  tx: number;
  ty: number;
  c: number;
  s: number;
  k: number;
}

const ease = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p);
const IDENTITY: Pose = { tx: 0, ty: 0, c: 1, s: 0, k: 1 };

export class Linius {
  private lines: Line[] = [];
  private bundles: Partial<Record<"a" | "b", Bundle>> = {};
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private fx = new Float32Array(0);
  private w = 0;
  private h = 0;
  private dpr = 1;
  private cx = 0;
  private cy = 0;
  private lw = 0;
  private lh = 0;
  private time: number | null = null;
  private sprite: HTMLCanvasElement | null = null;
  private spriteFor = "";
  private dotX: Float32Array[] = Array.from({ length: LEVELS }, () => new Float32Array(2048));
  private dotY: Float32Array[] = Array.from({ length: LEVELS }, () => new Float32Array(2048));
  private dotN = new Int32Array(LEVELS);

  constructor(private ctx: CanvasRenderingContext2D) {}

  resize(w: number, h: number, vh: number, dpr: number) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.lw = w * 1.16;
    this.lh = h * 1.16 * (SPAN_V / H);
    const bw = Math.max(this.lw, vh * 2);
    const sx = bw / W;
    const sy = (h * 1.16) / H;
    const x0 = -0.08 * w + (this.lw - bw) / 2;
    const y0 = -0.08 * h;
    this.cx = w / 2;
    this.cy = y0 + ORIGIN_V * sy;
    const du = STEP_PX / sx;
    const count = Math.ceil((W + 240) / du) + 1;
    this.lines = [];
    for (const key of ["a", "b"] as const) {
      for (const { t, y } of bundle(key)) {
        const dx = new Float32Array(count);
        const dy = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          const u = -120 + i * du;
          dx[i] = x0 + u * sx - this.cx;
          dy[i] = y0 + y(u) * sy - this.cy;
        }
        this.lines.push({ key, t, dx, dy });
      }
    }
    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.fx = new Float32Array(count);
    this.bundles = {};
  }

  paint(ink: Ink) {
    for (const key of ["a", "b"] as const) {
      const own = this.lines.filter((l) => l.key === key);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const l of own)
        for (let i = 0; i < l.dx.length; i++) {
          if (l.dx[i] < x0) x0 = l.dx[i];
          if (l.dx[i] > x1) x1 = l.dx[i];
          if (l.dy[i] < y0) y0 = l.dy[i];
          if (l.dy[i] > y1) y1 = l.dy[i];
        }
      x0 -= 4; y0 -= 4; x1 += 4; y1 += 4;
      const img = document.createElement("canvas");
      img.width = Math.max(1, Math.ceil((x1 - x0) * this.dpr));
      img.height = Math.max(1, Math.ceil((y1 - y0) * this.dpr));
      const g = img.getContext("2d")!;
      g.setTransform(this.dpr, 0, 0, this.dpr, -x0 * this.dpr, -y0 * this.dpr);
      g.strokeStyle = ink.color;
      g.lineCap = "round";
      g.lineJoin = "round";
      for (const l of own) {
        g.globalAlpha = (0.62 - Math.abs(l.t) * 0.6) * ink.k;
        g.lineWidth = 1.5 - Math.abs(l.t);
        g.beginPath();
        g.moveTo(l.dx[0], l.dy[0]);
        for (let i = 1; i < l.dx.length; i++) g.lineTo(l.dx[i], l.dy[i]);
        g.stroke();
      }
      this.bundles[key] = { img, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
  }

  private pose(key: "a" | "b", time: number | null): Pose {
    if (time === null) return IDENTITY;
    const { ms, from, to } = SWAY[key];
    const cycle = time / ms;
    const turn = Math.floor(cycle);
    const p = ease(turn % 2 ? 1 - (cycle - turn) : cycle - turn);
    const lerp = (i: number) => from[i] + (to[i] - from[i]) * p;
    const rad = (lerp(2) * Math.PI) / 180;
    return { tx: lerp(0) * this.lw, ty: lerp(1) * this.lh, c: Math.cos(rad), s: Math.sin(rad), k: lerp(3) };
  }

  private place(line: Line, p: Pose) {
    const { px, py } = this;
    for (let i = 0; i < line.dx.length; i++) {
      const lx = line.dx[i];
      const ly = line.dy[i] * p.k;
      px[i] = this.cx + p.tx + p.c * lx - p.s * ly;
      py[i] = this.cy + p.ty + p.s * lx + p.c * ly;
    }
  }

  pickOrigin(): [number, number] | null {
    const line = this.lines[2];
    if (!line) return null;
    this.place(line, this.pose("a", this.time));
    const picks: number[] = [];
    for (let i = 0; i < line.dx.length; i++)
      if (this.px[i] > this.w * 0.12 && this.px[i] < this.w * 0.88 && this.py[i] > 0 && this.py[i] < this.h) picks.push(i);
    if (!picks.length) return null;
    const i = picks[Math.floor(Math.random() * picks.length)];
    return [this.px[i], this.py[i]];
  }

  draw(time: number | null, cursor: Cursor | null, ripples: Ripple[], now: number, ink: Ink) {
    const { ctx, px, py, fx, dpr } = this;
    this.time = time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.w, this.h);
    const poses = { a: this.pose("a", time), b: this.pose("b", time) };
    for (const key of ["a", "b"] as const) {
      const b = this.bundles[key];
      if (!b) continue;
      const p = poses[key];
      ctx.setTransform(dpr * p.c, dpr * p.s, -dpr * p.s * p.k, dpr * p.c * p.k, dpr * (this.cx + p.tx), dpr * (this.cy + p.ty));
      ctx.drawImage(b.img, b.x, b.y, b.w, b.h);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cur = cursor && cursor.s > 0.002 ? cursor : null;
    const live = ripples
      .map((r) => {
        const age = now - r.born;
        return { x: r.x, y: r.y, R: age * RIPPLE_SPEED, amp: r.amp * Math.max(0, 1 - age / RIPPLE_MS) };
      })
      .filter((r) => r.amp > 0.01);
    if (!cur && !live.length) return;

    ctx.globalCompositeOperation = "destination-out";
    if (cur) {
      const a = Math.min(1, cur.s);
      const g = ctx.createRadialGradient(cur.x, cur.y, 0, cur.x, cur.y, REACH);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(CORE, `rgba(0,0,0,${a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cur.x - REACH, cur.y - REACH, REACH * 2, REACH * 2);
    }
    for (const r of live) {
      const r0 = Math.max(0, r.R - RIPPLE_EDGE);
      const r1 = r.R + RIPPLE_EDGE;
      const g = ctx.createRadialGradient(r.x, r.y, r0, r.x, r.y, r1);
      for (let j = 0; j <= 8; j++) {
        const d = -RIPPLE_EDGE + (j / 8) * RIPPLE_EDGE * 2;
        const at = (r.R + d - r0) / (r1 - r0);
        if (at < 0 || at > 1) continue;
        g.addColorStop(at, `rgba(0,0,0,${(r.amp * Math.exp(-(d * d) / ((RIPPLE_WIDTH * RIPPLE_WIDTH) / 4))).toFixed(3)})`);
      }
      ctx.fillStyle = g;
      ctx.fillRect(r.x - r1, r.y - r1, r1 * 2, r1 * 2);
    }
    ctx.globalCompositeOperation = "source-over";

    const key = `${ink.color}@${dpr}`;
    if (this.spriteFor !== key) {
      const d = Math.ceil((DOT_R * 1.35 * 2 + 2) * dpr);
      const sp = document.createElement("canvas");
      sp.width = sp.height = d;
      const g = sp.getContext("2d")!;
      g.fillStyle = ink.color;
      g.beginPath();
      g.arc(d / 2, d / 2, DOT_R * 1.35 * dpr, 0, Math.PI * 2);
      g.fill();
      this.sprite = sp;
      this.spriteFor = key;
    }
    this.dotN.fill(0);
    const scale = (1 + 0.35 * Math.min(1, cur?.s ?? 0)) / 1.35;
    for (const line of this.lines) {
      this.place(line, poses[line.key]);
      const n = line.dx.length;
      for (let i = 0; i < n; i++) {
        let f = 0;
        if (cur) {
          const dx = px[i] - cur.x;
          const dy = py[i] - cur.y;
          const r2 = dx * dx + dy * dy;
          if (r2 < REACH * REACH) {
            const t = Math.sqrt(r2) / REACH;
            f = (t <= CORE ? 1 : (1 - t) / (1 - CORE)) * Math.min(1, cur.s);
          }
        }
        for (const r of live) {
          const dx = px[i] - r.x;
          const dy = py[i] - r.y;
          const d = Math.sqrt(dx * dx + dy * dy) - r.R;
          if (d > -RIPPLE_EDGE && d < RIPPLE_EDGE) {
            const g = r.amp * Math.exp(-(d * d) / ((RIPPLE_WIDTH * RIPPLE_WIDTH) / 4));
            if (g > f) f = g;
          }
        }
        fx[i] = f > 1 ? 1 : f;
      }
      const dA = dotAlpha(line.t) * ink.k;
      let carry = 0;
      for (let i = 1; i < n; i++) {
        carry += Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]);
        if (carry < DOT_GAP) continue;
        carry -= DOT_GAP;
        const f = fx[i];
        if (f < DOT_MIN) continue;
        let x = px[i];
        let y = py[i];
        if (cur) {
          const dx = x - cur.x;
          const dy = y - cur.y;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r < REACH && r > 0.01) {
            const t = r / REACH;
            const out = (PUSH * REACH * cur.s * (1 - t) * (1 - t)) / r;
            x += dx * out;
            y += dy * out;
          }
        }
        for (const rp of live) {
          const dx = px[i] - rp.x;
          const dy = py[i] - rp.y;
          const r = Math.sqrt(dx * dx + dy * dy);
          const d = r - rp.R;
          if (r > 0.01 && d > -RIPPLE_EDGE && d < RIPPLE_EDGE) {
            const out = (RIPPLE_PUSH * rp.amp * Math.exp(-(d * d) / ((RIPPLE_WIDTH * RIPPLE_WIDTH) / 4))) / r;
            x += dx * out;
            y += dy * out;
          }
        }
        const level = Math.min(LEVELS, Math.round(dA * f * LEVELS)) - 1;
        if (level < 0) continue;
        const at = this.dotN[level];
        if (at < this.dotX[level].length) {
          this.dotX[level][at] = x;
          this.dotY[level][at] = y;
          this.dotN[level] = at + 1;
        }
      }
    }
    const sp = this.sprite!;
    const size = (sp.width / dpr) * scale;
    const half = size / 2;
    for (let i = 0; i < LEVELS; i++) {
      const n = this.dotN[i];
      if (!n) continue;
      ctx.globalAlpha = (i + 1) / LEVELS;
      const xs = this.dotX[i];
      const ys = this.dotY[i];
      for (let j = 0; j < n; j++) ctx.drawImage(sp, xs[j] - half, ys[j] - half, size, size);
    }
    ctx.globalAlpha = 1;
  }
}

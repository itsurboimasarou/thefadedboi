import type { Rect } from "@/components/layout/WindowManager";

export interface CanvasBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const MIN_W = 360;
const MIN_H = 260;

let probe: HTMLDivElement | null = null;

function ensureProbe(): HTMLDivElement | null {
  if (typeof document === "undefined") return null;
  if (probe && probe.isConnected) return probe;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText =
    "position:fixed;inset:var(--app-top) var(--app-right) var(--app-bottom) var(--app-left);pointer-events:none;visibility:hidden;z-index:-1;";
  document.documentElement.appendChild(el);
  probe = el;
  return el;
}

export function getDesktopCanvas(): CanvasBox {
  const el = ensureProbe();
  if (!el) {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    const h = typeof window !== "undefined" ? window.innerHeight : 800;
    return { left: 0, top: 0, right: w, bottom: h, width: w, height: h };
  }
  const r = el.getBoundingClientRect();
  const left = Math.round(r.left);
  const top = Math.round(r.top);
  const right = Math.round(r.right);
  const bottom = Math.round(r.bottom);
  return {
    left,
    top,
    right,
    bottom,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function subscribeDesktopCanvas(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  let raf = 0;
  const notify = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      cb();
    });
  };
  const el = ensureProbe();
  const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(notify) : null;
  if (ro && el) ro.observe(el);
  window.addEventListener("resize", notify);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    ro?.disconnect();
    window.removeEventListener("resize", notify);
  };
}

export function fitRectToCanvas(
  r: Rect,
  canvas: CanvasBox = getDesktopCanvas(),
  opts?: { minW?: number; minH?: number; fixed?: { w: number; h: number } }
): Rect {
  const minW = opts?.minW ?? MIN_W;
  const minH = opts?.minH ?? MIN_H;
  const maxW = Math.max(canvas.width, 1);
  const maxH = Math.max(canvas.height, 1);
  const w = opts?.fixed
    ? Math.min(opts.fixed.w, maxW)
    : Math.min(Math.max(r.w, Math.min(minW, maxW)), maxW);
  const h = opts?.fixed
    ? Math.min(opts.fixed.h, maxH)
    : Math.min(Math.max(r.h, Math.min(minH, maxH)), maxH);
  const maxX = Math.max(canvas.left, canvas.right - w);
  const maxY = Math.max(canvas.top, canvas.bottom - h);
  const x = Math.min(Math.max(r.x, canvas.left), maxX);
  const y = Math.min(Math.max(r.y, canvas.top), maxY);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}

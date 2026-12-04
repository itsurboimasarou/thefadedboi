export type Box = { x: number; y: number; w: number; h: number };

export interface IconSnap {
  el: HTMLElement;
  holder: HTMLElement;
  node: HTMLElement;
  box: Box;
  radius: number;
}

const FRESH_MS = 8000;
export const FRAMES = 30;
export const OPEN_MS = 560;
export const CLOSE_MS = 440;

const pending = new Map<string, IconSnap & { at: number }>();
const opening = new Map<string, { icon: IconSnap; start: number; full: boolean }>();

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

export const isSwitching = () => document.documentElement.classList.contains("app-switching");

export function calmMotion(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("lite-mode")
  );
}

function tileOf(el: Element | null | undefined): HTMLElement | null {
  if (!el) return null;
  if (el.matches(".desktop-icon-tile, .hubar-item")) return el as HTMLElement;
  return el.querySelector<HTMLElement>(".desktop-icon-tile");
}

function snap(el: HTMLElement): IconSnap | null {
  const box = boxOf(el);
  if (!box.w || !box.h) return null;
  const node = el.cloneNode(true) as HTMLElement;
  for (const attr of ["href", "id", "data-running", "aria-current", "data-tip", "aria-label"]) node.removeAttribute(attr);
  const holder = el.closest<HTMLElement>(".desktop-icon") ?? el;
  return { el, holder, node, box, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12 };
}

export function prepareLaunch(href: string, from?: Element | null) {
  const tile = tileOf(from);
  const s = tile && snap(tile);
  if (s) pending.set(href, { ...s, at: Date.now() });
  else pending.delete(href);
}

export function takeLaunch(href: string): IconSnap | null {
  const s = pending.get(href);
  pending.delete(href);
  return s && Date.now() - s.at < FRESH_MS ? s : null;
}

export function homeIcon(href: string): IconSnap | null {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  for (const sel of [`.desktop-icon[data-app="${href}"] .desktop-icon-tile`, `.hubar-item[href="${href}"]`]) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const s = snap(el);
    if (s && s.box.x + s.box.w > 0 && s.box.y + s.box.h > 0 && s.box.x < vw && s.box.y < vh) return s;
  }
  return null;
}

/* ── Curves ── */

function spring(zeta: number, omega: number) {
  if (zeta >= 1) return (t: number) => 1 - Math.exp(-omega * t) * (1 + omega * t);
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return (t: number) => 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
}

function curve(ms: number, ease: (t: number) => number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= FRAMES; k++) out.push(k === FRAMES ? 1 : ease(((k / FRAMES) * ms) / 1000));
  return out;
}

export const OPEN_CURVE = curve(OPEN_MS, spring(0.8, 13.5));
export const CLOSE_CURVE = curve(CLOSE_MS, spring(1, 15.5));

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lerpBox = (a: Box, b: Box, p: number): Box => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
});
const ramp = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

/* ── Frames ── */

interface Geometry {
  el: Box;
  view: Box;
  radius: number;
}

function geometryOf(win: HTMLElement, full: boolean): Geometry {
  const el = boxOf(win);
  const top = Math.max(el.y, 0);
  const bottom = Math.min(el.y + el.h, window.innerHeight);
  const view = full ? { x: el.x, y: top, w: el.w, h: Math.max(0, bottom - top) } : el;
  return { el, view, radius: full ? 0 : parseFloat(getComputedStyle(win).borderTopLeftRadius) || 0 };
}

function windowFrames(g: Geometry, icon: IconSnap, ps: number[]) {
  const s0 = Math.max(icon.box.w / g.view.w, icon.box.h / g.view.h);
  const ox = g.view.x + g.view.w / 2 - g.el.x;
  const oy = g.view.y + g.view.h / 2 - g.el.y;
  return ps.map((p) => {
    const r = lerpBox(icon.box, g.view, p);
    const s = lerp(s0, 1, p);
    const tx = r.x + r.w / 2 - (g.view.x + g.view.w / 2);
    const ty = r.y + r.h / 2 - (g.view.y + g.view.h / 2);
    const hw = r.w / (2 * s);
    const hh = r.h / (2 * s);
    const round = lerp(icon.radius, g.radius, p) / s;
    return {
      transformOrigin: `${ox}px ${oy}px`,
      transform: `translate(${tx}px, ${ty}px) scale(${s})`,
      clipPath: `inset(${oy - hh}px ${g.el.w - ox - hw}px ${g.el.h - oy - hh}px ${ox - hw}px round ${round}px)`,
    };
  });
}

function iconFrames(g: Geometry, icon: IconSnap, ps: number[], opacity: (p: number) => number) {
  return ps.map((p) => {
    const r = lerpBox(icon.box, g.view, p);
    return {
      left: `${r.x}px`,
      top: `${r.y}px`,
      width: `${r.w}px`,
      height: `${r.h}px`,
      borderRadius: `${lerp(icon.radius, g.radius, p)}px`,
      opacity: opacity(p),
    };
  });
}

const glyphFrames = (g: Geometry, icon: IconSnap, ps: number[]) =>
  ps.map((p) => ({ transform: `scale(${Math.min(3.2, lerpBox(icon.box, g.view, p).w / icon.box.w)})` }));

function ghostOf(icon: IconSnap): { ghost: HTMLElement; glyph: HTMLElement | null } {
  const ghost = icon.node.cloneNode(true) as HTMLElement;
  ghost.classList.add("morph-ghost");
  ghost.setAttribute("aria-hidden", "true");
  document.body.appendChild(ghost);
  return { ghost, glyph: ghost.querySelector<HTMLElement>(".icn") };
}

const desktopEl = () => document.querySelector<HTMLElement>(".desktop");

const offsets = (frames: Keyframe[]) => frames.map((f, k) => ({ ...f, offset: k / FRAMES }));

/* ── Runs ── */

interface Run {
  anims: Animation[];
  done: Promise<void>;
}

function play(parts: [Element | null | undefined, Keyframe[]][], ms: number, at = 0): Run {
  const anims = parts
    .filter((x): x is [Element, Keyframe[]] => !!x[0])
    .map(([el, frames]) => {
      const a = el.animate(offsets(frames), { duration: ms, easing: "linear" });
      if (at) a.currentTime = at;
      return a;
    });
  return { anims, done: Promise.allSettled(anims.map((a) => a.finished)).then(() => {}) };
}

export function openMorph(app: string, win: HTMLElement, icon: IconSnap, full: boolean, at = 0): Promise<void> {
  const g = geometryOf(win, full);
  if (!g.view.w || !g.view.h) return Promise.resolve();
  const ps = OPEN_CURVE;
  const root = document.documentElement;
  const run = play(
    [
      [win, windowFrames(g, icon, ps)],
      full ? [desktopEl(), ps.map((p) => ({ transform: `scale(${1 + 0.08 * Math.min(p, 1)})`, opacity: 1 - Math.min(p, 1) }))] : [null, []],
    ],
    OPEN_MS,
    at
  );
  if (!at) {
    opening.set(app, { icon, start: performance.now(), full });
    const { ghost, glyph } = ghostOf(icon);
    const fade = (p: number) => 1 - ramp(p, 0.08, 0.42);
    const extra = play([[ghost, iconFrames(g, icon, ps, fade)], [glyph, glyphFrames(g, icon, ps)]], OPEN_MS);
    icon.holder.style.visibility = "hidden";
    if (full) root.classList.add("app-morphing");
    extra.done.finally(() => ghost.remove());
    run.done = Promise.all([run.done, extra.done]).then(() => {});
  }
  return run.done.finally(() => {
    if (at) return;
    icon.holder.style.removeProperty("visibility");
    root.classList.remove("app-morphing");
    opening.delete(app);
  });
}

export function resumeOpen(app: string, win: HTMLElement) {
  const o = opening.get(app);
  if (!o) return;
  const elapsed = performance.now() - o.start;
  if (elapsed < OPEN_MS) openMorph(app, win, o.icon, o.full, elapsed);
}


export function closeMorph(win: HTMLElement, icon: IconSnap, full: boolean): Promise<void> {
  const g = geometryOf(win, full);
  if (!g.view.w || !g.view.h) return Promise.resolve();
  const ps = CLOSE_CURVE.map((p) => 1 - p);
  const { ghost, glyph } = ghostOf(icon);
  const winFrames = windowFrames(g, icon, ps).map((f, k) => ({
    ...f,
    visibility: "visible",
    opacity: 1 - ramp(1 - ps[k], 0.7, 0.95),
  }));
  const run = play(
    [
      [win, winFrames],
      [ghost, iconFrames(g, icon, ps, (p) => ramp(1 - p, 0.5, 0.85))],
      [glyph, glyphFrames(g, icon, ps)],
      full ? [desktopEl(), ps.map((p) => ({ transform: `scale(${1 + 0.08 * p})`, opacity: 1 - 0.85 * p }))] : [null, []],
    ],
    CLOSE_MS
  );
  icon.holder.style.visibility = "hidden";
  return run.done.finally(() => {
    ghost.remove();
    icon.holder.style.removeProperty("visibility");
  });
}

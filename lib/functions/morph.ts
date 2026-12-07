import { motionMode, type MotionLevel } from "@/lib/motion";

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
export const CLOSE_MS = 460;

const pending = new Map<string, IconSnap & { at: number }>();
const opening = new Map<string, { icon: IconSnap; start: number; full: boolean; level: MotionLevel; kind: "open" | "restore" }>();

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

export const isSwitching = () => document.documentElement.classList.contains("app-switching");

export { motionMode };

export const calmMotion = (): boolean => motionMode() === "off";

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

function spring(zeta: number, omega: number, v0 = 0) {
  if (zeta >= 1) return (t: number) => 1 - (1 + (omega - v0) * t) * Math.exp(-omega * t);
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return (t: number) =>
    1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega - v0) / wd) * Math.sin(wd * t));
}

function curve(ms: number, ease: (t: number) => number, land = false): number[] {
  const end = land ? ease(ms / 1000) : 1;
  const out: number[] = [];
  for (let k = 0; k <= FRAMES; k++) out.push(k === FRAMES ? 1 : ease(((k / FRAMES) * ms) / 1000) / end);
  return out;
}

export const OPEN_CURVE = curve(OPEN_MS, spring(0.8, 13.5));
export const CLOSE_CURVE = curve(CLOSE_MS, spring(1, 16, 9), true);

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lerpBox = (a: Box, b: Box, p: number): Box => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
});
const ramp = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

/* ── Geometry ── */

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

function centres(g: Geometry, icon: IconSnap) {
  const cx = g.view.x + g.view.w / 2;
  const cy = g.view.y + g.view.h / 2;
  const ix = icon.box.x + icon.box.w / 2;
  const iy = icon.box.y + icon.box.h / 2;
  const s = icon.box.w / Math.min(g.view.w, g.view.h);
  return {
    origin: `${cx - g.el.x}px ${cy - g.el.y}px`,
    small: `translate(${ix - cx}px, ${iy - cy}px) scale(${s})`,
    big: `translate(${cx - ix}px, ${cy - iy}px) scale(${1 / s})`,
  };
}

function pinView(win: HTMLElement, g: Geometry, round: number) {
  const top = g.view.y - g.el.y;
  const bottom = g.el.y + g.el.h - (g.view.y + g.view.h);
  win.style.clipPath = `inset(${top}px 0px ${bottom}px 0px round ${round}px)`;
}

/* ── Fluid frames ── */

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

const iconsAcross = (r: Box, icon: IconSnap) => Math.max(r.w / icon.box.w, r.h / icon.box.h);

function ghostFrames(g: Geometry, icon: IconSnap, ps: number[], opacity: (r: Box, p: number) => number) {
  const frames = ps.map((p) => {
    const r = lerpBox(icon.box, g.view, p);
    const sx = r.w / icon.box.w;
    const sy = r.h / icon.box.h;
    const round = lerp(icon.radius, g.radius, p);
    return {
      transform: `translate(${r.x - icon.box.x}px, ${r.y - icon.box.y}px) scale(${sx}, ${sy})`,
      borderRadius: `${round / sx}px / ${round / sy}px`,
      opacity: opacity(r, p),
    };
  });
  let held: string | undefined;
  for (const f of frames) if (f.opacity > 0) held ??= f.borderRadius;
  for (const f of frames) {
    if (f.opacity > 0) held = f.borderRadius;
    else if (held) f.borderRadius = held;
  }
  return frames;
}

const glyphFrames = (g: Geometry, icon: IconSnap, ps: number[]) =>
  ps.map((p) => {
    const r = lerpBox(icon.box, g.view, p);
    const sx = r.w / icon.box.w;
    const sy = r.h / icon.box.h;
    const k = Math.min(3.2, sx, sy);
    return { transform: `scale(${k / sx}, ${k / sy})` };
  });

function ghostOf(icon: IconSnap, origin: string): { ghost: HTMLElement; glyph: HTMLElement | null } {
  const ghost = icon.node.cloneNode(true) as HTMLElement;
  ghost.classList.add("morph-ghost");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    left: `${icon.box.x}px`,
    top: `${icon.box.y}px`,
    width: `${icon.box.w}px`,
    height: `${icon.box.h}px`,
    borderRadius: `${icon.radius}px`,
    transformOrigin: origin,
  });
  document.body.appendChild(ghost);
  return { ghost, glyph: ghost.querySelector<HTMLElement>(".icn") };
}

const desktopEl = () => document.querySelector<HTMLElement>(".desktop");

const spread = (frames: Keyframe[]) => frames.map((f, k) => ({ ...f, offset: k / FRAMES }));

/* ── Runs ── */

type Part = [Element | null | undefined, Keyframe[], KeyframeAnimationOptions];

interface Run {
  anims: Animation[];
  done: Promise<void>;
}

function play(parts: Part[], at = 0): Run {
  const anims = parts
    .filter((x): x is [Element, Keyframe[], KeyframeAnimationOptions] => !!x[0])
    .map(([el, frames, opts]) => {
      const a = el.animate(frames, { fill: "forwards", ...opts });
      if (at) a.currentTime = at;
      return a;
    });
  return { anims, done: Promise.allSettled(anims.map((a) => a.finished)).then(() => {}) };
}

const release = (run: Run) => run.anims.forEach((a) => a.cancel());

const LINEAR = { easing: "linear" } as const;

export const BALANCED_OPEN_MS = 420;
export const BALANCED_CLOSE_MS = 360;
export const BALANCED_OPEN = "cubic-bezier(0.2, 0.9, 0.3, 1.03)";
export const BALANCED_CLOSE = "cubic-bezier(0.3, 0.75, 0.25, 1)";
const BASIC_OPEN_MS = 220;
const BASIC_CLOSE_MS = 200;
const BASIC_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/* ── Aero Glide (Windows 7) ──
   A theme with windowMotion "aero" skips the icon morph. Windows smoothly glide
   in and out with a subtle vertical lift + scale, and minimize by gliding down
   into their taskbar or desktop icon. At "basic" nothing animates (Windows 7 Basic). */

const aero = () => document.documentElement.dataset.windowMotion === "aero";
const AERO_OPEN_MS = 230;
const AERO_CLOSE_MS = 180;
const AERO_MIN_MS = 260;
const AERO_OUT = "cubic-bezier(0.165, 0.84, 0.44, 1)";
const AERO_IN = "cubic-bezier(0.32, 0, 0.85, 0.55)";

function aeroCentre(win: HTMLElement, g: Geometry) {
  win.style.transformOrigin = `${g.view.x + g.view.w / 2 - g.el.x}px ${g.view.y + g.view.h / 2 - g.el.y}px`;
}

function aeroIconTransform(g: Geometry, icon: IconSnap | null): string {
  const cx = g.view.x + g.view.w / 2;
  const cy = g.view.y + g.view.h / 2;
  const tx = icon ? icon.box.x + icon.box.w / 2 - cx : 0;
  const ty = icon ? icon.box.y + icon.box.h / 2 - cy : window.innerHeight - cy;
  const s = icon ? Math.max(0.08, icon.box.w / g.view.w) : 0.22;
  return `translate(${tx}px, ${ty}px) scale(${s})`;
}

function aeroOpen(level: MotionLevel, win: HTMLElement, g: Geometry, icon: IconSnap | null, kind: "open" | "restore"): Promise<void> {
  if (level === "basic") return Promise.resolve();
  aeroCentre(win, g);
  const run =
    kind === "restore"
      ? play([
          [win, [{ transform: aeroIconTransform(g, icon) }, { transform: "none" }], { duration: AERO_MIN_MS, easing: AERO_OUT }],
          [win, [{ opacity: 0 }, { opacity: 0.88, offset: 0.35 }, { opacity: 1 }], { duration: AERO_MIN_MS, easing: AERO_OUT }],
        ])
      : play([
          [
            win,
            [{ opacity: 0, transform: `translateY(${level === "fluid" ? 14 : 8}px) scale(${level === "fluid" ? 0.96 : 0.98})` }, { opacity: 1, transform: "none" }],
            { duration: AERO_OPEN_MS, easing: AERO_OUT },
          ],
        ]);
  return run.done.then(() => {
    release(run);
    win.style.removeProperty("transform-origin");
  });
}

function aeroAway(level: MotionLevel, win: HTMLElement, g: Geometry, icon: IconSnap | null, kind: "close" | "minimize", onLand?: () => void): Promise<void> {
  if (level === "basic") {
    onLand?.();
    return Promise.resolve();
  }
  aeroCentre(win, g);
  const to =
    kind === "minimize"
      ? aeroIconTransform(g, icon)
      : `translateY(${level === "fluid" ? 10 : 6}px) scale(${level === "fluid" ? 0.96 : 0.98})`;
  const t = { duration: kind === "minimize" ? AERO_MIN_MS : AERO_CLOSE_MS, easing: AERO_IN };
  const run = play([
    [win, [{ transform: "none" }, { transform: to }], t],
    [win, [{ opacity: 1 }, { opacity: kind === "minimize" ? 0.88 : 0.9, offset: 0.35 }, { opacity: 0 }], t],
    [win, [HOLD_SEEN, HOLD_SEEN], t],
  ]);
  return run.done.then(() => {
    try {
      onLand?.();
    } finally {
      release(run);
      win.style.removeProperty("transform-origin");
    }
  });
}

/* ── Open ── */

function openParts(level: MotionLevel, g: Geometry, win: HTMLElement, icon: IconSnap, full: boolean, windowOnly = false): Part[] {
  if (level === "fluid") {
    const frames = windowFrames(g, icon, OPEN_CURVE).map((f, k) =>
      windowOnly ? { ...f, opacity: ramp(OPEN_CURVE[k], 0, 0.28) } : f
    );
    return [[win, spread(frames), { duration: OPEN_MS, ...LINEAR }]];
  }
  if (level === "balanced") {
    const c = centres(g, icon);
    const t = { duration: BALANCED_OPEN_MS, easing: BALANCED_OPEN };
    return [
      [win, [{ transform: c.small }, { transform: "none" }], t],
      [win, [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }], t],
    ];
  }
  const t = { duration: BASIC_OPEN_MS, easing: BASIC_EASE };
  return [[win, [{ opacity: 0, transform: `scale(${full ? 0.92 : 0.94})` }, { opacity: 1, transform: "none" }], t]];
}

const framedBy = new WeakMap<HTMLElement, number>();
let framing = 0;

function frameWindow(level: MotionLevel, g: Geometry, win: HTMLElement, icon: IconSnap | null, full: boolean): () => void {
  const token = ++framing;
  framedBy.set(win, token);
  win.style.removeProperty("clip-path");
  win.classList.remove("app-window--moving");
  if (level === "fluid") {
    win.style.removeProperty("transform-origin");
    return () => {};
  }
  win.style.transformOrigin =
    level === "balanced" && icon ? centres(g, icon).origin : `50% ${g.view.y + g.view.h / 2 - g.el.y}px`;
  if (full) pinView(win, g, level === "balanced" ? 28 : 0);
  win.classList.add("app-window--moving");
  return () => {
    if (framedBy.get(win) !== token) return;
    framedBy.delete(win);
    win.style.removeProperty("transform-origin");
    win.style.removeProperty("clip-path");
    win.classList.remove("app-window--moving");
  };
}

function desktopOpenParts(level: MotionLevel, full: boolean): Part[] {
  const desktop = full ? desktopEl() : null;
  if (!desktop) return [];
  if (level === "fluid") {
    return [[desktop, spread(OPEN_CURVE.map((p) => ({ transform: `scale(${1 + 0.08 * Math.min(p, 1)})`, opacity: 1 - Math.min(p, 1) }))), { duration: OPEN_MS, ...LINEAR }]];
  }
  if (level === "balanced") {
    return [[desktop, [{ opacity: 1 }, { opacity: 0 }], { duration: BALANCED_OPEN_MS, easing: BALANCED_OPEN }]];
  }
  return [];
}

function openExtras(level: MotionLevel, g: Geometry, icon: IconSnap, full: boolean): { parts: Part[]; ghost: HTMLElement } {
  const desktop = desktopOpenParts(level, full);
  if (level === "fluid") {
    const { ghost, glyph } = ghostOf(icon, "0 0");
    const t = { duration: OPEN_MS, ...LINEAR };
    return {
      ghost,
      parts: [
        [ghost, spread(ghostFrames(g, icon, OPEN_CURVE, (_, p) => 1 - ramp(p, 0.08, 0.42))), t],
        [glyph, spread(glyphFrames(g, icon, OPEN_CURVE)), t],
        ...desktop,
      ],
    };
  }
  if (level === "balanced") {
    const { ghost } = ghostOf(icon, "50% 50%");
    const c = centres(g, icon);
    const t = { duration: BALANCED_OPEN_MS, easing: BALANCED_OPEN };
    return {
      ghost,
      parts: [
        [ghost, [{ transform: "none" }, { transform: c.big }], t],
        [ghost, [{ opacity: 1 }, { opacity: 1, offset: 0.05 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], t],
        ...desktop,
      ],
    };
  }
  const { ghost } = ghostOf(icon, "50% 50%");
  return {
    ghost,
    parts: [
      [
        ghost,
        [
          { transform: "none", opacity: 1 },
          { transform: "scale(0.86)", opacity: 1, offset: 0.45 },
          { transform: "scale(1.04)", opacity: 0 },
        ],
        { duration: 280, easing: "ease-out" },
      ],
    ],
  };
}

export function openMorph(
  app: string,
  win: HTMLElement,
  icon: IconSnap,
  full: boolean,
  at = 0,
  kind: "open" | "restore" = "open",
): Promise<void> {
  const mode = at ? (opening.get(app)?.level ?? motionMode()) : motionMode();
  if (mode === "off") return Promise.resolve();
  const level = mode;
  const g = geometryOf(win, full);
  if (!g.view.w || !g.view.h) return Promise.resolve();
  if (aero()) return at ? Promise.resolve() : aeroOpen(level, win, g, icon, kind);
  const windowOnly = icon.el.matches(".hubar-item--backend") || (kind === "restore" && icon.el.matches(".hubar-item"));
  const root = document.documentElement;
  const unframe = frameWindow(level, g, win, icon, full);
  const run = play(openParts(level, g, win, icon, full, windowOnly), at);
  let extra: Run | null = null;
  let ghost: HTMLElement | null = null;
  if (!at) {
    opening.set(app, { icon, start: performance.now(), full, level, kind });
    if (windowOnly) {
      const desktop = desktopOpenParts(level, full);
      if (desktop.length) extra = play(desktop);
    } else {
      const x = openExtras(level, g, icon, full);
      ghost = x.ghost;
      extra = play(x.parts);
      icon.holder.style.visibility = "hidden";
    }
    if (full) root.classList.add("app-morphing");
  }
  return Promise.all([run.done, extra?.done]).then(() => {
    release(run);
    unframe();
    if (at) return;
    if (extra) release(extra);
    ghost?.remove();
    if (!windowOnly) icon.holder.style.removeProperty("visibility");
    root.classList.remove("app-morphing");
    opening.delete(app);
  });
}

export function resumeOpen(app: string, win: HTMLElement) {
  const o = opening.get(app);
  if (!o) return;
  const elapsed = performance.now() - o.start;
  const ms = o.level === "fluid" ? OPEN_MS : o.level === "balanced" ? BALANCED_OPEN_MS : BASIC_OPEN_MS;
  if (elapsed < ms) openMorph(app, win, o.icon, o.full, elapsed, o.kind);
}

/* ── Close and minimize ── */

const HOLD_SEEN = { visibility: "visible" } as const;

function closeFluid(
  g: Geometry,
  win: HTMLElement,
  icon: IconSnap,
  desktop: HTMLElement | null,
  windowOnly = false,
): { parts: Part[]; ghost: HTMLElement | null } {
  const ps = CLOSE_CURVE.map((p) => 1 - p);
  const boxes = ps.map((p) => lerpBox(icon.box, g.view, p));
  const winFrames = windowFrames(g, icon, ps).map((f, k) => ({
    ...f,
    ...HOLD_SEEN,
    opacity: ramp(iconsAcross(boxes[k], icon), 1.25, 2.6),
  }));
  const t = { duration: CLOSE_MS, ...LINEAR };
  const parts: Part[] = [
    [win, spread(winFrames), t],
    [desktop, spread(ps.map((p) => ({ transform: `scale(${1 + 0.08 * p})`, opacity: 1 - 0.85 * p }))), t],
  ];
  if (windowOnly) return { ghost: null, parts };
  const { ghost, glyph } = ghostOf(icon, "0 0");
  parts.splice(
    1,
    0,
    [ghost, spread(ghostFrames(g, icon, ps, (r) => 1 - ramp(iconsAcross(r, icon), 1.7, 3.4))), t],
    [glyph, spread(glyphFrames(g, icon, ps)), t],
  );
  return { ghost, parts };
}

function closeBalanced(
  g: Geometry,
  win: HTMLElement,
  icon: IconSnap,
  desktop: HTMLElement | null,
  windowOnly = false,
): { parts: Part[]; ghost: HTMLElement | null } {
  const c = centres(g, icon);
  const t = { duration: BALANCED_CLOSE_MS, easing: BALANCED_CLOSE };
  const parts: Part[] = [
    [win, [{ transform: "none" }, { transform: c.small }], t],
    [win, [{ opacity: 1 }, { opacity: 1, offset: 0.62 }, { opacity: 0, offset: 0.92 }, { opacity: 0 }], t],
    [win, [HOLD_SEEN, HOLD_SEEN], t],
    [desktop, [{ opacity: 0.2 }, { opacity: 1 }], t],
  ];
  if (windowOnly) return { ghost: null, parts };
  const { ghost } = ghostOf(icon, "50% 50%");
  parts.splice(
    3,
    0,
    [ghost, [{ transform: c.big }, { transform: "none" }], t],
    [ghost, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1, offset: 0.86 }, { opacity: 1 }], t],
  );
  return { ghost, parts };
}

function closeBasic(win: HTMLElement, icon: IconSnap | null, desktop: HTMLElement | null, full: boolean, windowOnly = false): Part[] {
  const t = { duration: BASIC_CLOSE_MS, easing: BASIC_EASE };
  const parts: Part[] = [
    [win, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `scale(${full ? 0.92 : 0.95})` }], t],
    [win, [HOLD_SEEN, HOLD_SEEN], t],
    [desktop, [{ opacity: 0.3 }, { opacity: 1 }], t],
  ];
  if (!windowOnly) {
    parts.push([
      icon?.el,
      [
        { transform: "scale(0.82)", opacity: 0.2 },
        { transform: "scale(1.06)", opacity: 1, offset: 0.6 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 320, delay: 90, easing: "ease-out", fill: "backwards" },
    ]);
  }
  return parts;
}

export function closeMorph(
  win: HTMLElement,
  icon: IconSnap | null,
  full: boolean,
  onLand?: () => void,
  kind: "close" | "minimize" = "minimize",
): Promise<void> {
  const mode = motionMode();
  const g = geometryOf(win, full);
  if (mode === "off" || !g.view.w || !g.view.h) {
    onLand?.();
    return Promise.resolve();
  }
  if (aero()) return aeroAway(mode, win, g, icon, kind, onLand);
  const desktop = full ? desktopEl() : null;
  const level: MotionLevel = icon ? mode : "basic";
  const windowOnly = !!icon && (icon.el.matches(".hubar-item--backend") || (kind === "minimize" && icon.el.matches(".hubar-item")));
  const unframe = frameWindow(level, g, win, icon, full);
  let ghost: HTMLElement | null = null;
  let parts: Part[];
  if (level === "fluid" && icon) ({ parts, ghost } = closeFluid(g, win, icon, desktop, windowOnly));
  else if (level === "balanced" && icon) ({ parts, ghost } = closeBalanced(g, win, icon, desktop, windowOnly));
  else parts = closeBasic(win, icon, desktop, full, windowOnly);
  const hides = !!ghost && !!icon && !windowOnly;
  if (hides) icon!.holder.style.visibility = "hidden";
  const run = play(parts);
  return run.done.then(() => {
    try {
      onLand?.();
    } finally {
      release(run);
      unframe();
      ghost?.remove();
      if (hides) icon!.holder.style.removeProperty("visibility");
    }
  });
}

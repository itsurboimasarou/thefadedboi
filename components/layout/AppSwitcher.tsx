import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Icon from "../ui/Icons";
import { useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { findApp } from "@/lib/configs/nav.config";
import { useLocalized } from "@/lib/i18n";
import { switcherUi as ui } from "@/lib/ui-strings";
import { SWITCHER_EVT } from "@/lib/panels";
import { isWindowed } from "@/lib/functions/useWindowed";
import { useIsoLayoutEffect } from "@/lib/functions/useIsoLayoutEffect";
import {
  BALANCED_CLOSE,
  BALANCED_CLOSE_MS,
  BALANCED_OPEN,
  BALANCED_OPEN_MS,
  CLOSE_CURVE,
  CLOSE_MS,
  FRAMES,
  OPEN_CURVE,
  OPEN_MS,
  calmMotion,
  motionMode,
} from "@/lib/functions/morph";

const RADIUS = 18;
const SLOP = 8;
const SNAPSHOT_DROP = [
  "app-window--focused",
  "app-window--launch",
  "app-window--leaving",
  "app-window--minimized",
  "app-window--closing",
  "app-window--dragging",
  "app-window--resizing",
];

interface Geo {
  vw: number;
  vh: number;
  w: number;
  h: number;
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

function measure(): Geo {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let h = Math.max(vh * 0.5, Math.min(vh * 0.62, vh - 200));
  let w = (h * vw) / vh;
  if (w > vw * 0.74) {
    w = vw * 0.74;
    h = (w * vh) / vw;
  }
  return { vw, vh, w, h };
}

function snapshot(win: HTMLElement, y: number): HTMLElement {
  const frame = document.createElement("div");
  frame.className = "switcher-frame";
  const scroll = document.createElement("div");
  scroll.className = "switcher-frame-scroll";
  const copy = win.cloneNode(true) as HTMLElement;
  copy.classList.remove(...SNAPSHOT_DROP);
  copy.classList.add("app-window--snap");
  copy.removeAttribute("data-app");
  copy.removeAttribute("inert");
  copy.style.removeProperty("z-index");
  copy.style.removeProperty("view-transition-name");
  for (const el of [copy, ...copy.querySelectorAll("[id], [name], [autofocus]")]) {
    el.removeAttribute("id");
    el.removeAttribute("name");
    el.removeAttribute("autofocus");
  }
  copy.querySelectorAll("audio, script").forEach((el) => el.remove());
  copy.querySelectorAll("video").forEach((v) => {
    v.removeAttribute("autoplay");
    v.muted = true;
    v.preload = "metadata";
  });
  copy.querySelectorAll("iframe").forEach((f) => {
    const stub = document.createElement("div");
    stub.className = f.className;
    stub.setAttribute("style", f.getAttribute("style") ?? "");
    f.replaceWith(stub);
  });
  const canvases = win.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((c, i) => {
    try {
      c.getContext("2d")?.drawImage(canvases[i], 0, 0);
    } catch {}
  });
  scroll.appendChild(copy);
  frame.appendChild(scroll);
  frame.dataset.y = String(Math.max(0, y));
  return frame;
}

function flip(shot: HTMLElement, grow: boolean): Promise<void> {
  const r = shot.getBoundingClientRect();
  const k = window.innerWidth / r.width;
  if (motionMode() === "balanced") {
    const big = `translate(${-r.left}px, ${-r.top}px) scale(${k})`;
    const a = shot.animate(grow ? [{ transform: "none" }, { transform: big }] : [{ transform: big }, { transform: "none" }], {
      duration: grow ? BALANCED_OPEN_MS : BALANCED_CLOSE_MS,
      easing: grow ? BALANCED_OPEN : BALANCED_CLOSE,
      fill: grow ? "forwards" : "none",
    });
    return a.finished.then(() => {}, () => {});
  }
  const frames = (grow ? OPEN_CURVE : CLOSE_CURVE).map((c, i) => {
    const p = grow ? c : 1 - c;
    const s = lerp(1, k, p);
    return {
      offset: i / FRAMES,
      transform: `translate(${lerp(0, -r.left, p)}px, ${lerp(0, -r.top, p)}px) scale(${s})`,
      borderRadius: `${lerp(RADIUS, 0, Math.min(1, p)) / s}px`,
    };
  });
  const a = shot.animate(frames, { duration: grow ? OPEN_MS : CLOSE_MS, easing: "linear", fill: grow ? "forwards" : "none" });
  return a.finished.then(() => {}, () => {});
}

const EASE_OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export default function AppSwitcher() {
  const t = useLocalized(ui);
  const lang = useLang();
  const wm = useWindows();
  const wmRef = useRef(wm);
  wmRef.current = wm;

  const [open, setOpen] = useState(false);
  const [cards, setCards] = useState<string[]>([]);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const openRef = useRef(false);
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const front = useRef<string | null>(null);
  const removed = useRef(new Set<string>());
  const busy = useRef(false);
  const returnFocus = useRef<Element | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<string, HTMLElement>());
  const shots = useRef(new Map<string, HTMLElement>());

  const start = useCallback(() => {
    if (openRef.current || isWindowed()) return;
    const { wins, focused } = wmRef.current;
    const live = wins.filter((w) => !w.closing).map((w) => w.href).reverse();
    const first = focused && live.includes(focused) ? focused : null;
    openRef.current = true;
    front.current = first;
    removed.current = new Set();
    busy.current = false;
    returnFocus.current = document.activeElement;
    setCards(first ? [first, ...live.filter((h) => h !== first)] : live);
    setGeo(measure());
    setChosen(null);
    setOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener(SWITCHER_EVT, start);
    return () => window.removeEventListener(SWITCHER_EVT, start);
  }, [start]);

  const finish = useCallback(() => {
    openRef.current = false;
    setOpen(false);
    setCards([]);
    setChosen(null);
    const back = returnFocus.current;
    returnFocus.current = null;
    if (back instanceof HTMLElement && back.isConnected && back !== document.body) back.focus({ preventScroll: true });
  }, []);

  const fadeOut = useCallback(() => {
    const root = rootRef.current;
    if (!root || calmMotion()) return finish();
    busy.current = true;
    root
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease", fill: "forwards" })
      .finished.then(finish, finish);
  }, [finish]);

  useIsoLayoutEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("app-switching");
    const main = document.querySelector(".main");
    const top = main ? main.getBoundingClientRect().top + window.scrollY : 0;
    for (const href of cardsRef.current) {
      const host = shots.current.get(href)?.querySelector<HTMLElement>(".switcher-shot-host");
      const win = document.querySelector<HTMLElement>(`.main .app-window[data-app="${href}"]`);
      if (!host || !win || host.firstChild) continue;
      const y = href === front.current ? window.scrollY : Number(win.dataset.scrollY ?? 0);
      const frame = snapshot(win, y - top);
      host.appendChild(frame);
      frame.firstElementChild!.scrollTop = Number(frame.dataset.y);
    }

    const root = rootRef.current;
    const keys = returnFocus.current instanceof HTMLElement && returnFocus.current.matches(":focus-visible");
    const first = keys ? shots.current.get(cardsRef.current[0]) : null;
    (first ?? root)?.focus({ preventScroll: true });
    if (!root || calmMotion()) return () => html.classList.remove("app-switching");

    root.querySelector(".switcher-backdrop")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease" });
    root.querySelector(".switcher-foot")?.animate(
      [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
      { duration: 340, delay: 160, easing: EASE_OUT, fill: "backwards" }
    );
    // Basic: every card fades in alike, the app in front included.
    const lead = motionMode() === "basic" ? null : front.current;
    cardsRef.current.forEach((href, i) => {
      const card = cardEls.current.get(href);
      const shot = shots.current.get(href);
      if (!card) return;
      if (href === lead && shot) {
        card.style.zIndex = "3";
        flip(shot, false).then(() => card.style.removeProperty("z-index"));
        card.querySelector(".switcher-card-head")?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 220,
          delay: 240,
          fill: "backwards",
        });
        return;
      }
      card.animate(
        [
          { opacity: 0, transform: lead ? "translateX(56px)" : "translateY(36px) scale(0.94)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 400, delay: (lead ? 140 : 0) + i * 45, easing: EASE_OUT, fill: "backwards" }
      );
    });
    return () => html.classList.remove("app-switching");
  }, [open]);

  const pick = useCallback(
    (href: string) => {
      if (busy.current) return;
      busy.current = true;
      setChosen(href);
      if (wmRef.current.focused !== href) wmRef.current.focus(href);
      const shot = shots.current.get(href);
      const card = cardEls.current.get(href);
      if (!shot || !card || calmMotion()) return finish();
      if (motionMode() === "basic") return fadeOut();
      for (const a of card.getAnimations({ subtree: true })) {
        try {
          a.finish();
        } catch {}
      }
      card.style.zIndex = "3";
      flip(shot, true).then(finish);
    },
    [finish, fadeOut]
  );

  const dismiss = useCallback(() => {
    if (busy.current) return;
    const f = wmRef.current.focused;
    if (f && cardsRef.current.includes(f) && !removed.current.has(f)) pick(f);
    else fadeOut();
  }, [pick, fadeOut]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dismiss]);

  const remove = useCallback(
    (href: string) => {
      if (busy.current || removed.current.has(href)) return;
      removed.current.add(href);
      wmRef.current.close(href);
      const left = cardsRef.current.filter((h) => !removed.current.has(h));
      const card = cardEls.current.get(href);
      const drop = () => setCards((cs) => cs.filter((h) => h !== href));
      if (!left.length) busy.current = true;
      if (!card || calmMotion()) {
        if (left.length) drop();
        else fadeOut();
        return;
      }
      const r = card.getBoundingClientRect();
      const from = card.style.transform || "none";
      const fade = card.style.opacity || "1";
      card.style.removeProperty("transform");
      card.style.removeProperty("opacity");
      card
        .animate(
          [
            { transform: from, opacity: fade },
            { transform: `translateY(${-(r.bottom + 40)}px)`, opacity: 0 },
          ],
          { duration: 240, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
        )
        .finished.then(() => {
          if (!left.length) return fadeOut();
          const gap = parseFloat(getComputedStyle(trackRef.current ?? card).columnGap) || 0;
          return card
            .animate([{ width: `${r.width}px`, marginRight: "0px" }, { width: "0px", marginRight: `${-gap}px` }], {
              duration: 260,
              easing: "ease",
              fill: "forwards",
            })
            .finished.then(drop);
        })
        .catch(drop);
    },
    [fadeOut]
  );

  const closeAll = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    const hrefs = cardsRef.current.filter((h) => !removed.current.has(h));
    for (const h of hrefs) {
      removed.current.add(h);
      wmRef.current.close(h);
    }
    if (calmMotion()) return fadeOut();
    const runs = hrefs.map((h, i) => {
      const card = cardEls.current.get(h);
      if (!card) return Promise.resolve();
      const r = card.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth) return Promise.resolve();
      return card
        .animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-(r.bottom + 40)}px)`, opacity: 0 }], {
          duration: 260,
          delay: i * 50,
          easing: "cubic-bezier(0.4, 0, 1, 1)",
          fill: "forwards",
        })
        .finished.then(() => {}, () => {});
    });
    Promise.all(runs).then(fadeOut);
  }, [fadeOut]);

  const drag = useRef<{
    id: number;
    href: string;
    el: HTMLElement;
    x: number;
    y: number;
    dy: number;
    v: number;
    at: number;
    active: boolean;
  } | null>(null);
  const dragged = useRef(false);

  const onDown = (e: PointerEvent<HTMLElement>, href: string) => {
    if (busy.current || e.button !== 0) return;
    dragged.current = false;
    drag.current = {
      id: e.pointerId,
      href,
      el: e.currentTarget,
      x: e.clientX,
      y: e.clientY,
      dy: 0,
      v: 0,
      at: e.timeStamp,
      active: false,
    };
  };

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dy) < SLOP || Math.abs(dy) < Math.abs(dx)) return;
      d.active = true;
      dragged.current = true;
      d.el.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - d.at);
    d.v = (dy - d.dy) / dt;
    d.dy = dy;
    d.at = e.timeStamp;
    const lift = dy < 0 ? dy : dy * 0.2;
    d.el.style.transform = `translateY(${lift}px)`;
    d.el.style.opacity = String(1 - Math.min(0.5, Math.max(0, -dy) / ((geo?.h ?? 500) * 2)));
  };

  const onUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.active) return;
    window.setTimeout(() => (dragged.current = false));
    const h = geo?.h ?? 500;
    if (-d.dy > h * 0.3 || (d.v < -0.5 && d.dy < -24)) {
      remove(d.href);
      return;
    }
    const from = d.el.style.transform;
    const fade = d.el.style.opacity;
    d.el.style.removeProperty("transform");
    d.el.style.removeProperty("opacity");
    d.el.animate([{ transform: from, opacity: fade }, { transform: "none", opacity: 1 }], {
      duration: 300,
      easing: "cubic-bezier(0.2, 0.9, 0.3, 1.15)",
    });
  };

  if (!open || !geo) return null;

  return (
    <div
      ref={rootRef}
      className={`switcher${chosen ? " switcher--opening" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      tabIndex={-1}
      style={
        {
          "--card-w": `${geo.w}px`,
          "--card-h": `${geo.h}px`,
          "--snap-w": `${geo.vw}px`,
          "--snap-h": `${geo.vh}px`,
          "--snap-s": geo.w / geo.vw,
        } as React.CSSProperties
      }
      onClick={(e) => {
        if (!(e.target as Element).closest(".switcher-card, button")) dismiss();
      }}
    >
      <div className="switcher-backdrop" aria-hidden="true" />
      <div ref={trackRef} className="switcher-track">
        {cards.map((href) => {
          const meta = findApp(href);
          const name = meta?.label[lang] ?? href;
          return (
            <div
              key={href}
              ref={(el) => {
                if (el) cardEls.current.set(href, el);
                else cardEls.current.delete(href);
              }}
              className={`switcher-card${chosen === href ? " switcher-card--chosen" : ""}`}
              onPointerDown={(e) => onDown(e, href)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onDragStart={(e) => e.preventDefault()}
            >
              <div className="switcher-card-head">
                <span className="desktop-icon-tile switcher-card-icon" aria-hidden="true">
                  {meta && <Icon name={meta.icon} size={15} weight="Filled" />}
                </span>
                <span className="switcher-card-name">{name}</span>
                <button
                  type="button"
                  className="switcher-card-close"
                  aria-label={t.close(name)}
                  onClick={() => {
                    if (!dragged.current) remove(href);
                  }}
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
              <button
                type="button"
                ref={(el) => {
                  if (el) shots.current.set(href, el);
                  else shots.current.delete(href);
                }}
                className="switcher-shot"
                aria-label={t.open(name)}
                onClick={() => {
                  if (!dragged.current) pick(href);
                }}
              >
                <span className="switcher-shot-host" aria-hidden="true" inert />
              </button>
            </div>
          );
        })}
      </div>
      {!cards.length && <p className="switcher-empty">{t.empty}</p>}
      <div className="switcher-foot">
        {cards.length > 0 && (
          <>
            <p className="switcher-hint">{t.hint}</p>
            <button type="button" className="switcher-clear" aria-label={t.closeAll} data-tip={t.closeAll} onClick={closeAll}>
              <Icon name="close" size={22} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

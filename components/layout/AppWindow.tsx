import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import Icon from "../ui/Icons";
import { useWindows, useWindowSlot, type Rect } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { findApp, type NavItem } from "@/lib/configs/nav.config";
import { useServedApps } from "@/lib/functions/useServerApps";
import { useLocalized } from "@/lib/i18n";
import { appWindowUi as ui } from "@/lib/ui-strings";
import { createSetting, type Setting } from "@/lib/setting";
import { isWindowed, useWindowed } from "@/lib/functions/useWindowed";
import { useIsoLayoutEffect } from "@/lib/functions/useIsoLayoutEffect";
import useHideOnScrollDown from "@/lib/functions/useHideOnScrollDown";
import { appScroller, isDocScroller, onAppScroll, scrollerBox } from "@/lib/functions/appScroller";
import { calmMotion, closeMorph, homeIcon, isSwitching, motionMode, openMorph, resumeOpen, takeLaunch, taskbarIcon } from "@/lib/functions/morph";
import { fitRectToCanvas, getDesktopCanvas, subscribeDesktopCanvas, type CanvasBox } from "@/lib/functions/windowCanvas";

export const appMaxKey = (href: string) => `app-max:${href}`;

const maxSettings = new Map<string, Setting<boolean>>();

function maxSetting(href: string): Setting<boolean> {
  let s = maxSettings.get(href);
  if (!s) {
    s = createSetting<boolean>({
      key: appMaxKey(href),
      event: "app-max-change",
      fallback: false,
      parse: (raw) => raw === "1",
      serialize: (v) => (v ? "1" : null),
    });
    maxSettings.set(href, s);
  }
  return s;
}

const noSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

const calm = () => {
  const m = motionMode();
  return m === "off" || m === "basic";
};

const isFullScreen = () => !isWindowed();

const INTERACTIVE = "button, a, input, select, textarea, [role='radiogroup'], [role='tablist']";
const DRAG_SLOP = 4;
const UNMAX_SLOP = 6;
const MIN_W = 360;
const MIN_H = 260;

type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

const rectOf = (el: HTMLElement): Rect => {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height };
};

function paintRect(win: HTMLElement, r: Rect) {
  win.style.setProperty("--win-left", `${r.x}px`);
  win.style.setProperty("--win-top", `${r.y}px`);
  win.style.setProperty("--win-w", `${r.w}px`);
  win.style.setProperty("--win-h", `${r.h}px`);
}

const FrameCtx = createContext<{ overlay: HTMLElement | null }>({ overlay: null });
export const useAppOverlay = () => useContext(FrameCtx).overlay;

type Motion = "open" | "launch" | "settled";

export default function AppWindow({
  app,
  pending,
  heading,
  headingText,
  description,
  media,
  menu,
  expandable: expandableProp,
  resizable: resizableProp,
  wide,
  className,
  children,
}: {
  app: string;
  pending?: boolean;
  heading?: ReactNode;
  headingText?: string;
  description?: ReactNode;
  media?: ReactNode;
  menu?: ReactNode;
  expandable?: boolean;
  resizable?: boolean;
  wide?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const lang = useLang();
  const t = useLocalized(ui);
  const wm = useWindows();
  const slot = useWindowSlot();
  const windowed = useWindowed();
  const full = !windowed;
  const hydrated = useHydrated();
  const served = useServedApps();
  const meta: NavItem | undefined = findApp(app) ?? served.find((a) => a.href === app);
  const name = meta?.label[lang] ?? "";
  const expandable = expandableProp ?? meta?.expandable ?? true;
  const resizable = resizableProp ?? meta?.resizable ?? true;
  const fixedSize = meta?.size ? ("en" in meta.size ? meta.size[lang] : meta.size) : undefined;
  const roomy = wide ?? !!meta?.wide;

  const focused = slot?.focused ?? true;
  const minimized = !!slot?.minimized;
  const closing = !!slot?.closing;
  const offset = slot?.offset ?? { x: 0, y: 0 };
  const rect = slot?.rect ?? null;
  const visible = !minimized && !closing && (windowed || focused);

  const setting = maxSetting(app);
  const max = setting.use() && expandable;

  const winRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const interactiveDown = useRef(false);
  const titleId = useId();
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [motion, setMotion] = useState<Motion>("open");
  const launchRef = useRef<ReturnType<typeof takeLaunch>>(null);
  const launchKindRef = useRef<"open" | "restore">("open");
  const [launchTick, setLaunchTick] = useState(0);
  const [handling, setHandling] = useState<null | "move" | "resize">(null);
  const [canvas, setCanvas] = useState<CanvasBox | null>(null);
  const barHidden = useHideOnScrollDown(full && focused, winRef);
  useIsoLayoutEffect(() => {
    const win = winRef.current;
    if (!win || !slot) return;
    if (slot.shown) {
      setMotion("settled");
      resumeOpen(app, win);
    } else {
      const from = takeLaunch(app);
      if (from && !calmMotion()) {
        launchRef.current = from;
        launchKindRef.current = "open";
        setMotion("launch");
        setLaunchTick((n) => n + 1);
      }
    }
    wm.markShown(app);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useIsoLayoutEffect(() => {
    const win = winRef.current;
    const from = launchRef.current;
    if (!launchTick || !win || !from) return;
    launchRef.current = null;
    openMorph(app, win, from, isFullScreen(), 0, launchKindRef.current);
  }, [launchTick]);

  const wasAway = useRef(minimized);
  useIsoLayoutEffect(() => {
    const win = winRef.current;
    if (!win) return;
    if (minimized || closing) {
      if (wasAway.current) return;
      wasAway.current = true;
      if (calmMotion() || isFullScreen()) return;
      const isAero = document.documentElement.dataset.windowMotion === "aero";
      const target = isAero && !closing ? taskbarIcon(app) : homeIcon(app);
      closeMorph(win, target, false, undefined, closing ? "close" : "minimize");
      return;
    }
    if (!wasAway.current) return;
    wasAway.current = false;
    const isAero = document.documentElement.dataset.windowMotion === "aero";
    const from = takeLaunch(app) ?? (isAero ? taskbarIcon(app) : homeIcon(app));
    if (from && !calmMotion()) {
      launchRef.current = from;
      launchKindRef.current = "restore";
      setMotion("launch");
      setLaunchTick((n) => n + 1);
    } else setMotion("open");
    wm.markShown(app);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minimized, closing]);

  const wasFocused = useRef(focused);
  const [leaving, setLeaving] = useState(false);
  const goingHome =
    full &&
    wasFocused.current &&
    !focused &&
    wm.focused === null &&
    typeof window !== "undefined" &&
    !calmMotion() &&
    !isSwitching();
  useIsoLayoutEffect(() => {
    const was = wasFocused.current;
    wasFocused.current = focused;
    if (!full || !was || focused || wm.focused !== null || calmMotion() || isSwitching()) return;
    const win = winRef.current;
    if (!win) return;
    setLeaving(true);
    closeMorph(win, homeIcon(app), true, () => flushSync(() => setLeaving(false)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused, full]);

  useEffect(() => {
    if (visible) return;
    winRef.current?.querySelectorAll("video, audio").forEach((m) => (m as HTMLMediaElement).pause());
  }, [visible]);

  useEffect(() => {
    const bar = barRef.current;
    const win = winRef.current;
    if (!bar || !win) return;
    const ro = new ResizeObserver(() => win.style.setProperty("--app-bar-h", `${bar.offsetHeight}px`));
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const body = bodyRef.current;
    const win = winRef.current;
    if (!body || !win || full || !focused) return;
    if (interactiveDown.current) {
      interactiveDown.current = false;
      return;
    }
    if (!win.contains(document.activeElement)) body.focus({ preventScroll: true });
  }, [full, focused]);

  const savedY = useRef(0);
  useIsoLayoutEffect(() => {
    if (!full || !focused) return;
    window.scrollTo({ top: savedY.current, behavior: "instant" });
    const off = onAppScroll(() => (savedY.current = window.scrollY), () => winRef.current);
    const win = winRef.current;
    return () => {
      off();
      if (win) win.dataset.scrollY = String(savedY.current);
    };
  }, [full, focused]);

  useEffect(() => {
    if (!windowed) return;
    const sync = () => {
      const next = getDesktopCanvas();
      setCanvas((prev) =>
        prev &&
        prev.left === next.left &&
        prev.top === next.top &&
        prev.right === next.right &&
        prev.bottom === next.bottom
          ? prev
          : next
      );
    };
    sync();
    return subscribeDesktopCanvas(sync);
  }, [windowed]);

  const activeCanvas = canvas ?? (hydrated && windowed ? getDesktopCanvas() : null);
  const lockSize = !resizable ? fixedSize : undefined;
  const displayRect =
    rect && activeCanvas
      ? fitRectToCanvas(rect, activeCanvas, { minW: MIN_W, minH: MIN_H, fixed: lockSize })
      : rect;

  const safeOffset = (() => {
    if (displayRect || !activeCanvas) return offset;
    const defaultW = fixedSize?.w ?? (roomy ? 1480 : 1180);
    const defaultH = fixedSize?.h ?? activeCanvas.height;
    const slackX = Math.max(0, Math.floor((activeCanvas.width - Math.min(defaultW, activeCanvas.width)) / 2));
    const slackY = Math.max(0, Math.floor((activeCanvas.height - Math.min(defaultH, activeCanvas.height)) / 2));
    return {
      x: Math.min(Math.max(offset.x, -slackX), slackX),
      y: Math.min(Math.max(offset.y, -slackY), slackY),
    };
  })();

  useEffect(() => {
    if (pending) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const head = headRef.current;
      if (!head) return;
      const s = appScroller(head);
      const edge = isDocScroller(s) ? (barRef.current?.offsetHeight ?? 0) : scrollerBox(s).top;
      setCollapsed(head.getBoundingClientRect().bottom <= edge + 2);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    const off = onAppScroll(schedule, () => headRef.current);
    window.addEventListener("resize", schedule);
    return () => {
      off();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
    };
  }, [windowed, max, pending]);

  const toggleMax = () => {
    const win = winRef.current;
    const next = !max;
    const update = () => {
      flushSync(() => setting.set(next));
    };
    const doc = document as ViewTransitionDoc;
    const isAero = document.documentElement.dataset.windowMotion === "aero";
    if (!win || calm() || isAero || !doc.startViewTransition) return update();
    const hubar = document.querySelector<HTMLElement>(".hubar");
    const statusbar = document.querySelector<HTMLElement>(".statusbar");
    win.style.viewTransitionName = "app-window";
    if (hubar) hubar.style.viewTransitionName = "app-hubar";
    if (statusbar) statusbar.style.viewTransitionName = "app-statusbar";
    const clear = () => {
      win.style.viewTransitionName = "";
      if (hubar) hubar.style.viewTransitionName = "";
      if (statusbar) statusbar.style.viewTransitionName = "";
    };
    const vt = doc.startViewTransition(update);
    if (vt) vt.finished.finally(clear);
    else clear();
  };

  const onBarDoubleClick = (e: MouseEvent) => {
    if (!expandable || full) return;
    if ((e.target as Element).closest(INTERACTIVE)) return;
    toggleMax();
  };

  const gesture = useRef<{
    id: number;
    kind: "move" | Edge;
    sx: number;
    sy: number;
    from: Rect;
    to: Rect;
    fromMax: boolean;
    active: boolean;
    raf: number;
  } | null>(null);

  useEffect(
    () => () => {
      if (gesture.current?.raf) cancelAnimationFrame(gesture.current.raf);
    },
    []
  );

  const activate = (g: NonNullable<typeof gesture.current>) => {
    g.active = true;
    if (!slot?.rect) wm.place(app, g.from);
    setHandling(g.kind === "move" ? "move" : "resize");
  };

  const begin = (e: PointerEvent<HTMLElement>, kind: "move" | Edge) => {
    const win = winRef.current;
    if (!win || !slot || full || e.button !== 0) return;
    if ((!resizable || max) && kind !== "move") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const from = rectOf(win);
    const g = {
      id: e.pointerId,
      kind,
      sx: e.clientX,
      sy: e.clientY,
      from,
      to: from,
      fromMax: max,
      active: false,
      raf: 0,
    };
    gesture.current = g;
    if (kind !== "move") activate(g);
  };

  const flushGesture = (win: HTMLElement, g: NonNullable<typeof gesture.current>) => {
    g.raf = 0;
    if (g.kind === "move") {
      win.style.transform = `translate3d(${g.to.x - g.from.x}px, ${g.to.y - g.from.y}px, 0)`;
    } else {
      paintRect(win, g.to);
    }
  };

  const onGestureMove = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    const win = winRef.current;
    if (!g || !win || e.pointerId !== g.id) return;
    const dx = e.clientX - g.sx;
    const dy = e.clientY - g.sy;
    if (!g.active) {
      if (g.fromMax) {
        if (dy < UNMAX_SLOP) return;
        const maxRect = g.from;
        const rx = Math.min(Math.max((g.sx - maxRect.x) / Math.max(maxRect.w, 1), 0), 1);
        const row = barRef.current?.querySelector<HTMLElement>(".app-bar-row");
        const grabY = g.sy - (row ? row.getBoundingClientRect().top : maxRect.y);
        flushSync(() => setting.set(false));
        const restoredBarH = barRef.current?.offsetHeight ?? 36;
        const barY = Math.min(Math.max(grabY, 10), Math.max(restoredBarH - 6, 10));
        const base = displayRect ?? rectOf(win);
        const restored = fitRectToCanvas(
          {
            x: e.clientX - rx * base.w,
            y: e.clientY - barY,
            w: base.w,
            h: base.h,
          },
          getDesktopCanvas(),
          { minW: MIN_W, minH: MIN_H, fixed: lockSize }
        );
        g.fromMax = false;
        g.from = restored;
        g.to = restored;
        g.sx = e.clientX;
        g.sy = e.clientY;
        g.active = true;
        win.style.removeProperty("transform");
        paintRect(win, restored);
        flushSync(() => {
          wm.place(app, restored);
          setHandling("move");
        });
        return;
      }
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      activate(g);
    }
    const box = getDesktopCanvas();
    const f = g.from;
    let { x, y, w, h } = f;
    if (g.kind === "move") {
      x += dx;
      y += dy;
    } else {
      if (g.kind.includes("e")) w = Math.min(Math.max(f.w + dx, MIN_W), box.right - f.x);
      if (g.kind.includes("w")) {
        w = Math.min(Math.max(f.w - dx, MIN_W), f.x + f.w - box.left);
        x = f.x + f.w - w;
      }
      if (g.kind.includes("s")) h = Math.min(Math.max(f.h + dy, MIN_H), box.bottom - f.y);
      if (g.kind.includes("n")) {
        h = Math.min(Math.max(f.h - dy, MIN_H), f.y + f.h - box.top);
        y = f.y + f.h - h;
      }
    }
    g.to = fitRectToCanvas({ x, y, w, h }, box, { minW: MIN_W, minH: MIN_H, fixed: lockSize });
    if (!g.raf) g.raf = requestAnimationFrame(() => flushGesture(win, g));
  };

  const onGestureEnd = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    const win = winRef.current;
    if (!g || e.pointerId !== g.id) return;
    if (g.raf) cancelAnimationFrame(g.raf);
    gesture.current = null;
    if (e.currentTarget.hasPointerCapture(g.id)) e.currentTarget.releasePointerCapture(g.id);
    if (!g.active) return;
    if (win) {
      win.style.removeProperty("transform");
      paintRect(win, g.to);
    }
    setHandling(null);
    wm.place(app, g.to);
  };

  const gestureHandlers = {
    onPointerMove: onGestureMove,
    onPointerUp: onGestureEnd,
    onPointerCancel: onGestureEnd,
    onLostPointerCapture: onGestureEnd,
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  };

  const classes = [
    "app-window",
    expandable && "app-window--expandable",
    !resizable && "app-window--fixed",
    max && "app-window--max",
    !hydrated && "app-window--boot",
    roomy && "app-window--wide",
    menu && "app-window--has-menu",
    pending && "app-window--pending",
    focused && "app-window--focused",
    rect && "app-window--placed",
    handling === "move" && "app-window--dragging",
    handling === "resize" && "app-window--resizing",
    minimized && "app-window--minimized",
    closing && "app-window--closing",
    motion === "launch" && "app-window--launch",
    motion === "settled" && "app-window--settled",
    (goingHome || leaving) && "app-window--leaving",
    collapsed && "app-window--collapsed",
    barHidden && "app-window--bar-hidden",
    className,
  ].filter(Boolean).join(" ");

  const sub = headingText ?? (typeof heading === "string" ? heading : undefined);

  return (
    <article
      ref={winRef}
      className={classes}
      data-app={app}
      aria-labelledby={titleId}
      inert={minimized || closing || (full && !focused) ? true : undefined}
      style={
        {
          ...(windowed ? { zIndex: 10 + (slot?.z ?? 0) } : {}),
          ...(fixedSize ? { "--app-w": `${fixedSize.w}px`, "--app-h": `${fixedSize.h}px` } : {}),
          ...(goingHome || leaving ? { "--leave-top": `${-savedY.current}px` } : {}),
          ...(displayRect
            ? { "--win-left": `${displayRect.x}px`, "--win-top": `${displayRect.y}px`, "--win-w": `${displayRect.w}px`, "--win-h": `${displayRect.h}px` }
            : { "--win-x": `${safeOffset.x}px`, "--win-y": `${safeOffset.y}px` }),
        } as React.CSSProperties
      }
      onPointerDownCapture={(e) => {
        if (slot && !focused && !closing) {
          if ((e.target as Element).closest(`${INTERACTIVE}, summary, [tabindex]`)) interactiveDown.current = true;
          wm.focus(app);
        }
      }}
    >
      <div
        ref={barRef}
        className="app-bar"
        onDoubleClick={onBarDoubleClick}
        onPointerDown={(e) => {
          if (!(e.target as Element).closest(INTERACTIVE)) begin(e, "move");
        }}
        {...gestureHandlers}
      >
        <div className="app-bar-row">
          <div className="app-bar-id">
            <span className="app-bar-icon" aria-hidden="true">
              {meta && <Icon name={meta.icon} size={17} weight="Filled" />}
            </span>
            <span className="app-bar-names">
              <span className="app-bar-name" id={pending ? titleId : undefined}>{name}</span>
              {sub && (
                <span className="app-bar-sub" aria-hidden="true">
                  <span className="app-bar-sub-sep">/</span>
                  {sub}
                </span>
              )}
            </span>
          </div>
          {menu && <div className="app-bar-menu">{menu}</div>}
          <div className="app-bar-actions">
            <button
              type="button"
              className="app-bar-btn app-bar-btn--min"
              aria-label={t.minimize}
              data-tip={t.minimize}
              onClick={() => wm.minimize(app)}
            >
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
            {expandable && (
              <button
                type="button"
                className="app-bar-btn app-bar-btn--max"
                aria-pressed={max}
                aria-label={max ? t.restore : t.expand}
                data-tip={max ? t.restore : t.expand}
                onClick={toggleMax}
              >
                <Icon name={max ? "shrink" : "expand"} size={16} />
              </button>
            )}
            <button
              type="button"
              className="app-bar-btn app-bar-btn--close"
              aria-label={t.close}
              data-tip={t.close}
              onClick={() => wm.close(app)}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      </div>
      <div ref={bodyRef} className="app-body" tabIndex={-1}>
        {pending ? (
          <WindowLoader icon={meta?.icon} failed={!!slot?.failed} onRetry={() => wm.retry(app)} />
        ) : (
          <FrameCtx.Provider value={{ overlay }}>
            <div className="app-inner">
              <header className={`app-hero${media ? " app-hero--media" : ""}`}>
                {media}
                <div className="app-hero-text">
                  <h1 ref={headRef} id={titleId} className="app-heading">{heading}</h1>
                  {description && <div className="app-desc">{description}</div>}
                </div>
              </header>
              <div className="app-content reveal">{children}</div>
            </div>
          </FrameCtx.Provider>
        )}
      </div>
      <div ref={setOverlay} className="app-overlay" />
      {resizable && (
        <div className="app-resize" aria-hidden="true">
          {EDGES.map((edge) => (
            <span
              key={edge}
              className={`app-resize-${edge}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                begin(e, edge);
              }}
              {...gestureHandlers}
            />
          ))}
        </div>
      )}
    </article>
  );
}

function WindowLoader({ icon, failed, onRetry }: { icon?: string; failed: boolean; onRetry: () => void }) {
  const t = useLocalized(ui);

  if (failed) {
    return (
      <div className="app-loading app-loading--failed" role="alert">
        <span className="app-loading-icon">
          <Icon name="caution" size={30} />
        </span>
        <p>{t.failed}</p>
        <button type="button" className="btn btn--ghost" onClick={onRetry}>
          <Icon name="circleArrow" size={16} />
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="app-loading" role="status" aria-live="polite">
      <div className="page-progress app-loading-bar" aria-hidden="true">
        <span className="page-progress-bar page-progress-bar--primary" />
        <span className="page-progress-bar page-progress-bar--secondary" />
      </div>
      <span className="app-loading-icon" aria-hidden="true">
        {icon && <Icon name={icon} size={34} weight="Filled" />}
      </span>
      <span className="sr-only">{t.loading}</span>
    </div>
  );
}

import { useEffect, useRef, type RefObject } from "react";

const SWIPE = 36;
const SLOP = 10;
const HOLD_MS = 450;
const PAUSE_MS = 260;

export default function useBarGestures(
  ref: RefObject<HTMLElement | null>,
  edge: "top" | "bottom" | "left" | "right",
  enabled: boolean,
  on: { home: () => void; hold: () => void }
) {
  const cb = useRef(on);
  cb.current = on;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || (edge !== "top" && edge !== "bottom")) return;
    let start: { x: number; y: number } | null = null;
    let inward = 0;
    let held = false;
    let timer = 0;

    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const hold = () => {
      stop();
      held = true;
      start = null;
      navigator.vibrate?.(12);
      cb.current.hold();
    };
    const down = (e: TouchEvent) => {
      stop();
      held = false;
      const t = e.touches[0];
      start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      inward = 0;
      if (start) timer = window.setTimeout(hold, HOLD_MS);
    };
    const move = (e: TouchEvent) => {
      if (!start) return;
      const t = e.touches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const now = edge === "bottom" ? -dy : dy;
      if (Math.abs(now - inward) < 3 && Math.abs(dx) < SLOP) return;
      inward = now;
      stop();
      if (inward > SWIPE && Math.abs(dx) < inward * 0.7) timer = window.setTimeout(hold, PAUSE_MS);
    };
    const up = (e: TouchEvent) => {
      stop();
      if (held) {
        held = false;
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      start = null;
      const inwardNow = edge === "bottom" ? -dy : dy;
      if (inwardNow > SWIPE && Math.abs(dx) < inwardNow * 0.7) cb.current.home();
    };
    const cancel = () => {
      stop();
      start = null;
      held = false;
    };
    const menu = (e: Event) => e.preventDefault();

    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: true });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", cancel);
    el.addEventListener("contextmenu", menu);
    return () => {
      stop();
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", cancel);
      el.removeEventListener("contextmenu", menu);
    };
  }, [ref, edge, enabled]);
}

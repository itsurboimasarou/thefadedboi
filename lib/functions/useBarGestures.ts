import { useEffect, useRef, type RefObject } from "react";

const SWIPE = 36;

export default function useBarGestures(
  ref: RefObject<HTMLElement | null>,
  edge: "top" | "bottom" | "left" | "right",
  enabled: boolean,
  onHome: () => void
) {
  const cb = useRef(onHome);
  cb.current = onHome;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || (edge !== "top" && edge !== "bottom")) return;
    let start: { x: number; y: number } | null = null;

    const down = (e: TouchEvent) => {
      const t = e.touches[0];
      start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    };
    const up = (e: TouchEvent) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      start = null;
      const inward = edge === "bottom" ? -dy : dy;
      if (inward > SWIPE && Math.abs(dx) < inward * 0.7) cb.current();
    };
    const cancel = () => {
      start = null;
    };

    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchend", up, { passive: true });
    el.addEventListener("touchcancel", cancel);
    return () => {
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", cancel);
    };
  }, [ref, edge, enabled]);
}

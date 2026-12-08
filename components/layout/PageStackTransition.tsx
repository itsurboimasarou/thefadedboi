import { useEffect, useRef, useState, type ReactNode } from "react";
import { stackNeighbour } from "@/lib/configs/nav.config";
import useEdgeSwipeNav, { type StackDir } from "@/lib/functions/useEdgeSwipeNav";
import { primeBgVideo } from "./VideoBackground";
import { useActiveApp, useWindows } from "./WindowManager";


const REVEAL_MS = 380;
const SETTLE_MS = 240;

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

function motionDisabled(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("lite-mode")
  );
}

function veilOffset(dir: StackDir, progress: number): number {
  return dir === "up" ? (1 - progress) * 100 : (progress - 1) * 100;
}

export default function PageStackTransition({ children }: { children: ReactNode }) {
  const wm = useWindows();
  const active = useActiveApp();
  const [drag, setDrag] = useState<{ dir: StackDir; settle: boolean } | null>(null);
  const [reveal, setReveal] = useState<StackDir | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const veilRef = useRef<HTMLDivElement>(null);
  const dragAt = useRef<number>(100);
  const dragging = useRef(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const target = (d: StackDir) => stackNeighbour(active, d === "up" ? 1 : -1);

  useEdgeSwipeNav({
    canGo: (d) => !reveal && !!target(d),
    onDrag: (d, progress) => {
      if (motionDisabled()) return;
      const pct = veilOffset(d, progress);
      dragAt.current = pct;
      if (veilRef.current) {
        veilRef.current.style.setProperty("--stack-at", `${pct}%`);
      }
      if (!dragging.current) {
        dragging.current = true;
        setDrag({ dir: d, settle: false });
      }
    },
    onEnd: (d, _progress, commit) => {
      dragging.current = false;
      const href = target(d);
      if (!commit || !href) {
        const endPct = veilOffset(d, 0);
        dragAt.current = endPct;
        if (veilRef.current) veilRef.current.style.setProperty("--stack-at", `${endPct}%`);
        setDrag((cur) => (cur ? { ...cur, settle: true } : null));
        timers.current.push(setTimeout(() => setDrag(null), SETTLE_MS));
        return;
      }
      primeBgVideo(href);
      if (motionDisabled()) {
        setDrag(null);
        wm.launch(href);
        return;
      }
      const endPct = veilOffset(d, 1);
      dragAt.current = endPct;
      if (veilRef.current) veilRef.current.style.setProperty("--stack-at", `${endPct}%`);
      setDrag({ dir: d, settle: true });
      timers.current.push(
        setTimeout(() => {
          wm.launch(href);
          setDrag(null);
          setReveal(d);
          timers.current.push(setTimeout(() => setReveal(null), REVEAL_MS));
        }, SETTLE_MS)
      );
    },
  });

  const visible = drag !== null || reveal !== null;
  const swiping = drag !== null;

  useEffect(() => {
    if (!visible) return;
    const stop = (e: Event) => {
      if (e.cancelable) e.preventDefault();
    };
    const keys = (e: KeyboardEvent) => {
      const typing = (e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]");
      if (SCROLL_KEYS.has(e.key) && !typing) e.preventDefault();
    };
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", keys);
    };
  }, [visible]);

  useEffect(() => {
    if (!swiping) return;
    const root = document.documentElement;
    root.classList.add("stack-swiping");
    return () => root.classList.remove("stack-swiping");
  }, [swiping]);

  return (
    <>
      {children}
      {visible && (
        <div
          ref={veilRef}
          className="stack-veil"
          data-phase={drag ? "drag" : "reveal"}
          data-dir={drag ? drag.dir : reveal ?? "up"}
          data-settle={drag?.settle ? "" : undefined}
          style={drag ? ({ "--stack-at": `${dragAt.current}%` } as React.CSSProperties) : undefined}
          aria-hidden="true"
        />
      )}
    </>
  );
}

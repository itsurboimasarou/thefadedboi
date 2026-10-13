import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/router";
import { stackDirection, stackNeighbour } from "@/lib/configs/nav.config";
import useEdgeSwipeNav, { type StackDir } from "@/lib/functions/useEdgeSwipeNav";
import { primeBgVideo } from "./VideoBackground";
import { EntranceMark, MIN_SHOWN, markOutMs } from "./EntranceLoader";
import { useEntranceLoader } from "../controls/EntranceStyle";

type Phase = "idle" | "cover" | "reveal";

const COVER_MS = 300;
const REVEAL_MS = 380;
const SETTLE_MS = 240;
const MARK_AFTER_MS = 150;

let veiled = false;
export const isStackNavigating = () => veiled;

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

const NavigateCtx = createContext<(href: string) => void>(() => {});

export function useStackNavigate(): (href: string) => void {
  return useContext(NavigateCtx);
}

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
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [dir, setDir] = useState<StackDir>("up");
  const [drag, setDrag] = useState<{ dir: StackDir; progress: number; settle: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const awaitingLoad = useRef(false);
  const [mark, setMark] = useState<"off" | "in" | "out">("off");
  const markAt = useRef(0);
  const logo = useRef(false);
  logo.current = useEntranceLoader();

  const push = useCallback(
    (href: string) => {
      router.push(href);
      if (!logo.current) return;
      timers.current.push(
        setTimeout(() => {
          markAt.current = performance.now();
          setMark("in");
        }, MARK_AFTER_MS)
      );
    },
    [router]
  );

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const navigate = useCallback(
    (href: string) => {
      if (href === router.pathname || awaitingLoad.current) return;
      primeBgVideo(href);
      if (motionDisabled()) {
        router.push(href);
        return;
      }

      clearTimers();
      setDir(stackDirection(router.pathname, href));
      setPhase("cover");
      awaitingLoad.current = true;
      veiled = true;

      timers.current.push(setTimeout(() => push(href), COVER_MS));
    },
    [router, push]
  );

  const target = useCallback(
    (d: StackDir) => stackNeighbour(router.pathname, d === "up" ? 1 : -1),
    [router.pathname]
  );

  useEdgeSwipeNav({
    canGo: (d) => !awaitingLoad.current && !!target(d),
    onDrag: (d, progress) => {
      if (motionDisabled()) return;
      setDrag({ dir: d, progress, settle: false });
    },
    onEnd: (d, _progress, commit) => {
      const href = target(d);
      if (!commit || !href) {
        setDrag((cur) => (cur ? { ...cur, progress: 0, settle: true } : null));
        timers.current.push(setTimeout(() => setDrag(null), SETTLE_MS));
        return;
      }
      primeBgVideo(href);
      if (motionDisabled()) {
        router.push(href);
        return;
      }
      clearTimers();
      setDir(d);
      setDrag({ dir: d, progress: 1, settle: true });
      awaitingLoad.current = true;
      veiled = true;
      timers.current.push(setTimeout(() => push(href), SETTLE_MS));
    },
  });

  useEffect(() => {
    const onComplete = () => {
      if (!awaitingLoad.current) return;
      clearTimers();
      const reveal = () => {
        awaitingLoad.current = false;
        veiled = false;
        setDrag(null);
        setPhase("reveal");
        timers.current.push(
          setTimeout(() => {
            setPhase("idle");
            setMark("off");
          }, REVEAL_MS)
        );
      };
      if (!markAt.current) {
        reveal();
        return;
      }
      const left = Math.max(0, MIN_SHOWN - (performance.now() - markAt.current));
      markAt.current = 0;
      timers.current.push(
        setTimeout(() => {
          setMark("out");
          timers.current.push(setTimeout(reveal, markOutMs()));
        }, left)
      );
    };
    const onError = () => {
      awaitingLoad.current = false;
      veiled = false;
      markAt.current = 0;
      clearTimers();
      setDrag(null);
      setMark("off");
      setPhase("idle");
    };

    router.events.on("routeChangeComplete", onComplete);
    router.events.on("routeChangeError", onError);
    return () => {
      router.events.off("routeChangeComplete", onComplete);
      router.events.off("routeChangeError", onError);
    };
  }, [router.events]);

  const visible = phase !== "idle" || drag !== null;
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
    <NavigateCtx.Provider value={navigate}>
      {children}
      {visible && (
        <div
          className={`stack-veil${mark === "out" ? " mark-out" : ""}`}
          data-phase={drag ? "drag" : phase}
          data-dir={drag ? drag.dir : dir}
          data-settle={drag?.settle ? "" : undefined}
          style={drag ? { "--stack-at": `${veilOffset(drag.dir, drag.progress)}%` } as React.CSSProperties : undefined}
          aria-hidden="true"
        >
          {mark !== "off" && <EntranceMark />}
        </div>
      )}
    </NavigateCtx.Provider>
  );
}

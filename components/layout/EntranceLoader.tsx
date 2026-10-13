import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ENTRANCE_REPLAY_EVT } from "../controls/EntranceStyle";

const TILT = 24.9;
const CENTRE = 500;
const BARS = [
  { cx: 274, cy: 499, w: 110, h: 471, r: 55 },
  { cx: 492, cy: 508, w: 114, h: 390, r: 32 },
  { cx: 724, cy: 499, w: 110, h: 471, r: 55 },
];

export const MIN_SHOWN = 1150;
export const LEAVE = 1850;
export const markOutMs = () => (document.documentElement.dataset.entrance === "outline" ? 960 : 360);
const MAX_SHOWN = 7000;

export function EntranceMark() {
  return (
    <svg className="entrance-mark" viewBox="0 0 1000 1000">
      {BARS.map((b, i) => (
        <g
          key={b.cx}
          className="entrance-slot"
          style={{ "--i": i, "--dx": `${CENTRE - b.cx}px`, "--dy": `${CENTRE - b.cy}px` } as CSSProperties}
        >
          <g transform={`translate(${b.cx} ${b.cy}) rotate(${TILT})`}>
            <rect
              className="entrance-bar"
              pathLength={1}
              x={-b.w / 2}
              y={-b.h / 2}
              width={b.w}
              height={b.h}
              rx={b.r}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function EntranceLoader() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    let leaving = false;
    const leaveAfter = (ms: number) => {
      if (leaving) return;
      clear();
      timers.current.push(
        setTimeout(() => {
          leaving = true;
          setPhase("out");
          timers.current.push(setTimeout(() => setPhase("gone"), LEAVE));
        }, ms)
      );
    };
    const shown = () => {
      const t = rootRef.current?.querySelector(".entrance-bar")?.getAnimations?.()[0]?.currentTime;
      return typeof t === "number" ? t : performance.now();
    };
    const onLoad = () => leaveAfter(Math.max(0, MIN_SHOWN - shown()));
    const replay = () => {
      window.removeEventListener("load", onLoad);
      clear();
      leaving = false;
      setPhase("gone");
      requestAnimationFrame(() => {
        setPhase("in");
        leaveAfter(MIN_SHOWN + 500);
      });
    };

    if (document.readyState === "complete") onLoad();
    else {
      window.addEventListener("load", onLoad, { once: true });
      leaveAfter(Math.max(0, MAX_SHOWN - shown()));
    }
    window.addEventListener(ENTRANCE_REPLAY_EVT, replay);
    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener(ENTRANCE_REPLAY_EVT, replay);
      clear();
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className={`entrance entrance--${phase}`} ref={rootRef} aria-hidden="true">
      <EntranceMark />
    </div>
  );
}

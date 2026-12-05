import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ENTRANCE_REPLAY_EVT } from "../controls/EntranceStyle";
import { playCyberSound, preloadCyberSound } from "../themes/cyber/sound";
import { getLook } from "@/lib/look";
import { useLocalized } from "@/lib/i18n";
import { entranceUi } from "@/lib/ui-strings";

const TILT = 24.9;
const CENTRE = 500;
const BARS = [
  { cx: 274, cy: 499, w: 110, h: 471, r: 55 },
  { cx: 492, cy: 508, w: 114, h: 390, r: 32 },
  { cx: 724, cy: 499, w: 110, h: 471, r: 55 },
];

export const MIN_SHOWN = 1150;
export const LEAVE = 1850;
const CYBER_WELCOME_MS = 760;
export const markOutMs = () => (document.documentElement.dataset.entrance === "outline" ? 960 : 360);
const MAX_SHOWN = 7000;

type Phase = "in" | "logon" | "welcome" | "out" | "gone";

function entranceDisabled() {
  return (
    document.documentElement.classList.contains("lite-mode") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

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
  const t = useLocalized(entranceUi);
  const [phase, setPhase] = useState<Phase>("in");
  const [cyberMode, setCyberMode] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLButtonElement>(null);
  const signingInRef = useRef(false);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const signIn = useCallback(() => {
    if (signingInRef.current) return;
    signingInRef.current = true;
    clearTimers();
    preloadCyberSound("logon", undefined, true);
    setPhase("welcome");
    timers.current.push(
      setTimeout(() => {
        setPhase("out");
        timers.current.push(setTimeout(() => playCyberSound("logon"), 550));
        timers.current.push(setTimeout(() => setPhase("gone"), LEAVE));
      }, CYBER_WELCOME_MS)
    );
  }, [clearTimers]);

  useEffect(() => {
    if (phase !== "logon") return;
    tileRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        signIn();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, signIn]);

  useEffect(() => {
    let leaving = false;
    const leaveAfter = (ms: number) => {
      if (leaving) return;
      clearTimers();
      timers.current.push(
        setTimeout(() => {
          leaving = true;
          setPhase("out");
          timers.current.push(setTimeout(() => setPhase("gone"), LEAVE));
        }, ms)
      );
    };
    const shown = () => {
      const cur = rootRef.current?.querySelector(".entrance-bar")?.getAnimations?.()[0]?.currentTime;
      return typeof cur === "number" ? cur : performance.now();
    };
    const onLoad = () => leaveAfter(Math.max(0, MIN_SHOWN - shown()));

    const startCyberLogon = () => {
      clearTimers();
      window.removeEventListener("load", onLoad);
      if (entranceDisabled()) {
        setCyberMode(false);
        setPhase("gone");
        return;
      }
      signingInRef.current = false;
      setCyberMode(true);
      preloadCyberSound("logon");
      setPhase("logon");
    };

    const replay = () => {
      window.removeEventListener("load", onLoad);
      clearTimers();
      leaving = false;
      if (getLook() === "cyber") {
        startCyberLogon();
        return;
      }
      setCyberMode(false);
      setPhase("gone");
      requestAnimationFrame(() => {
        setPhase("in");
        leaveAfter(MIN_SHOWN + 500);
      });
    };

    if (getLook() === "cyber") {
      startCyberLogon();
    } else if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
      leaveAfter(Math.max(0, MAX_SHOWN - shown()));
    }

    window.addEventListener(ENTRANCE_REPLAY_EVT, replay);
    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener(ENTRANCE_REPLAY_EVT, replay);
      clearTimers();
    };
  }, [clearTimers]);

  if (phase === "gone") return null;

  const isCyberLogon = cyberMode && (phase === "logon" || phase === "welcome" || phase === "out");

  return (
    <div
      className={`entrance entrance--${phase}`}
      ref={rootRef}
      role={phase === "logon" ? "dialog" : undefined}
      aria-modal={phase === "logon" ? "true" : undefined}
      aria-label={phase === "logon" ? t.signIn : undefined}
      aria-hidden={phase === "logon" ? undefined : true}
    >
      {isCyberLogon ? (
        <div className={`w7-logon${phase !== "logon" ? " w7-logon--welcome" : ""}`}>
          {phase === "logon" ? (
            <button ref={tileRef} type="button" className="w7-logon-btn" onClick={signIn}>
              {t.clickToSignIn}
            </button>
          ) : (
            <div className="w7-logon-welcome">
              <span className="w7-logon-spinner" aria-hidden="true" />
              <span className="w7-logon-welcome-text">{t.welcome}</span>
            </div>
          )}
        </div>
      ) : (
        <EntranceMark />
      )}
    </div>
  );
}

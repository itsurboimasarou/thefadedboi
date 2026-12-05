import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { skyAllowed, useStars, useStarRate, DEFAULT_STAR_RATE } from "../controls/StarMode";
import { useLiteMode } from "../controls/LiteMode";
import { useLookTheme } from "@/lib/look";
import type { ThemeSky } from "@/lib/types";

interface BurstRate {
  kind: "burst";
  showerMin: number;
  showerMax: number;
  staggerMin: number;
  staggerMax: number;
  quietMin: number;
  quietMax: number;
  maxLive: number;
}

interface StreamRate {
  kind: "stream";
  gapMin: number;
  gapMax: number;
  maxLive: number;
}

type Rate = BurstRate | StreamRate;

const RATES: Rate[] = [
  { kind: "burst", showerMin: 1, showerMax: 2, staggerMin: 200, staggerMax: 700, quietMin: 9000, quietMax: 15000, maxLive: 3 },
  { kind: "burst", showerMin: 2, showerMax: 5, staggerMin: 140, staggerMax: 620, quietMin: 4200, quietMax: 8400, maxLive: 5 },
  { kind: "stream", gapMin: 650, gapMax: 1700, maxLive: 8 },
  { kind: "stream", gapMin: 90, gapMax: 360, maxLive: 16 },
];

const FIRST_MIN = 600;
const FIRST_MAX = 2200;
const DUR_MIN = 0.9;
const DUR_MAX = 1.6;

interface Star {
  id: number;
  style: CSSProperties;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function makeStar(id: number): Star {
  const overTop = Math.random() < 0.65;
  const top = overTop ? rand(-3, 3) : rand(0, 35);
  const left = overTop ? rand(30, 100) : rand(97, 101);
  return {
    id,
    style: {
      top: `${top.toFixed(1)}%`,
      left: `${left.toFixed(1)}%`,
      ["--star-angle" as string]: `${rand(128, 146).toFixed(1)}deg`,
      ["--star-dist" as string]: `${rand(85, 125).toFixed(0)}vmax`,
      ["--star-dur" as string]: `${rand(DUR_MIN, DUR_MAX).toFixed(2)}s`,
      ["--star-tail" as string]: `${rand(80, 140).toFixed(0)}px`,
    },
  };
}

function useMediaBackdrop(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setOn(root.classList.contains("has-bg-video"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return on;
}

export default function ShootingStars() {
  const on = useStars();
  const lite = useLiteMode();
  const theme = useLookTheme();
  if (!skyAllowed(theme) || !on || lite) return null;
  return <ShootingStarsInner sky={theme.sky} />;
}

function ShootingStarsInner({ sky }: { sky?: ThemeSky }) {
  const media = useMediaBackdrop();
  const rateIndex = useStarRate();
  const rate: Rate = useMemo(
    () =>
      sky
        ? { kind: "stream", ...(sky.rates[rateIndex] ?? sky.rates[DEFAULT_STAR_RATE]) }
        : RATES[rateIndex] ?? RATES[DEFAULT_STAR_RATE],
    [sky, rateIndex]
  );
  const active = !media;
  const [stars, setStars] = useState<Star[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    if (!active) {
      setStars([]);
      return;
    }

    const timers = new Set<number>();
    let running = false;

    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };

    const spawn = () =>
      setStars((live) =>
        live.length >= rate.maxLive ? live : [...live, sky ? { id: seq.current++, style: sky.make() } : makeStar(seq.current++)]
      );

    const shower = (r: BurstRate) => {
      const count = Math.round(rand(r.showerMin, r.showerMax));
      let at = 0;
      for (let i = 0; i < count; i++) {
        later(spawn, at);
        at += rand(r.staggerMin, r.staggerMax);
      }
      later(() => shower(r), at + DUR_MAX * 1000 + rand(r.quietMin, r.quietMax));
    };

    const stream = (r: StreamRate) => {
      spawn();
      later(() => stream(r), rand(r.gapMin, r.gapMax));
    };

    const start = () => {
      if (running) return;
      running = true;
      if (rate.kind === "stream") later(() => stream(rate), rand(FIRST_MIN, FIRST_MAX) / 3);
      else later(() => shower(rate), rand(FIRST_MIN, FIRST_MAX));
    };
    
    const halt = () => {
      running = false;
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };

    const onVisibility = () => {
      if (document.hidden) {
        halt();
        setStars([]);
      } else {
        start();
      }
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      halt();
    };
  }, [active, rate, sky]);

  if (!active) return null;

  return (
    <div className="sky" aria-hidden="true">
      {stars.map((s) => (
        <span
          key={s.id}
          className={sky ? `star ${sky.className}` : "star"}
          style={s.style}
          onAnimationEnd={() =>
            setStars((live) => live.filter((x) => x.id !== s.id))
          }
        >
          {sky?.glyph}
        </span>
      ))}
    </div>
  );
}

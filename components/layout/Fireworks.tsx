import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { isNewYear } from "@/lib/new-year";

export const FIREWORKS_EVT = "fireworks-play";

const PALETTES = [
  ["#ffd36e", "#ffb347", "#fff6d8"],
  ["#ff5a6a", "#ffb36b", "#ffe4a8"],
  ["#7dffb2", "#4fd18b", "#eafff3"],
  ["#ff8fd8", "#c58bff", "#ffe1f4"],
  ["#8fd8ff", "#5aa6ff", "#e6f6ff"],
];

interface Shot { x: number; y: number; burst: number; delay: number; palette: number }

const SHOTS: Shot[] = [
  { x: 22, y: 30, burst: 42, delay: 0.2, palette: 0 },
  { x: 74, y: 24, burst: 48, delay: 0.7, palette: 1 },
  { x: 48, y: 18, burst: 38, delay: 1.3, palette: 2 },
  { x: 86, y: 38, burst: 34, delay: 1.8, palette: 3 },
  { x: 12, y: 20, burst: 36, delay: 2.3, palette: 4 },
  { x: 60, y: 34, burst: 46, delay: 2.8, palette: 1 },
  { x: 34, y: 26, burst: 50, delay: 3.4, palette: 0 },
];
const DUR = 2.4;
const SHOW_MS = (Math.max(...SHOTS.map((s) => s.delay)) + DUR) * 1000 + 300;

const calm = () =>
  document.documentElement.classList.contains("lite-mode") ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function afterEntrance(run: () => void): () => void {
  const clear = () => {
    const e = document.querySelector(".entrance");
    return !e || e.classList.contains("entrance--out");
  };
  if (clear()) {
    run();
    return () => {};
  }
  const mo = new MutationObserver(() => {
    if (!clear()) return;
    mo.disconnect();
    run();
  });
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

export default function Fireworks() {
  const [field, setField] = useState<HTMLElement | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    setField(document.getElementById("orb-field"));
    const play = () => {
      if (!calm()) setRun((n) => n + 1);
    };
    window.addEventListener(FIREWORKS_EVT, play);
    const stop = isNewYear() ? afterEntrance(play) : () => {};
    return () => {
      stop();
      window.removeEventListener(FIREWORKS_EVT, play);
    };
  }, []);

  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setRun(0), SHOW_MS);
    return () => clearTimeout(t);
  }, [run]);

  if (!run || !field) return null;

  return createPortal(
    <div className="fireworks" key={run} aria-hidden="true">
      {SHOTS.map((s, i) => {
        const [c1, c2, c3] = PALETTES[s.palette];
        const style = {
          "--x": `${s.x}%`,
          "--y": `${s.y}vh`,
          "--burst": `${s.burst}vmin`,
          "--delay": `${s.delay}s`,
          "--dur": `${DUR}s`,
          "--c1": c1,
          "--c2": c2,
          "--c3": c3,
        } as CSSProperties;
        return <span key={i} className="firework" style={style} />;
      })}
    </div>,
    field
  );
}

import React, { useEffect, useRef, useState } from "react";
import { useActiveApp } from "./WindowManager";
import Icon from "../ui/Icons";
import Marquee from "../ui/Marquee";
import StatusBadge from "../widgets/StatusBadge";
import StatusClock from "../widgets/StatusClock";
import PerfIndicator from "../widgets/PerfIndicator";
import { useDock } from "../controls/HuBarDock";
import { useCompact } from "@/lib/functions/useHuBarFit";
import { appScroller } from "@/lib/functions/appScroller";
import { useMusicPlayback } from "@/lib/musicState";
import { toggleControlPanel, toggleMusicPlayer, usePanelView } from "@/lib/panels";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi, statusBarUi as ui } from "@/lib/ui-strings";

const PULL_START = 8;
const PULL_FULL = 130;
const PULL_COMMIT = 0.35;
const PULL_TRAVEL = 56;

export default function StatusBar() {
  const t = useLocalized(ui);
  const compact = useCompact();
  const dock = useDock();
  const { nowPlaying } = useMusicPlayback();
  const ct = useLocalized(controlPanelUi);
  const view = usePanelView();
  const playerOpen = view === "player";
  const controlsOpen = view === "controls";
  const edge = dock === "bottom" ? "top" : "bottom";
  const pathname = useActiveApp();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    if (!compact || pathname === "/") {
      setSolid(false);
      return;
    }
    let queued = 0;
    const read = () => {
      queued = 0;
      const scroller = document.documentElement.classList.contains("no-scroll")
        ? document.querySelector(".main")
        : appScroller();
      if (!scroller) return;
      const above = scroller.scrollTop;
      const below = scroller.scrollHeight - scroller.clientHeight - above;
      setSolid((edge === "top" ? above : below) > 12);
    };
    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(read);
    };
    read();
    const settle = setTimeout(read, 400);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (queued) cancelAnimationFrame(queued);
      clearTimeout(settle);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [compact, edge, pathname]);

  const pull = useRef<{
    x: number;
    y: number;
    target: "player" | "controls" | null;
    el: HTMLElement | null;
    progress: number;
  } | null>(null);

  const release = (commit: boolean) => {
    const p = pull.current;
    pull.current = null;
    if (!p?.el) return;
    for (const prop of ["transition", "visibility", "opacity", "transform"]) {
      p.el.style.removeProperty(prop);
    }
    if (!commit || p.progress < PULL_COMMIT) return;
    if (p.target === "player") toggleMusicPlayer();
    else toggleControlPanel();
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    pull.current = { x: t.clientX, y: t.clientY, target: null, el: null, progress: 0 };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const p = pull.current;
    if (!p) return;
    const t = e.touches[0];
    const inward = (t.clientY - p.y) * (edge === "top" ? 1 : -1);

    if (!p.el) {
      if (inward < PULL_START || inward < Math.abs(t.clientX - p.x) * 1.2) return;
      const target = p.x < window.innerWidth / 2 ? "player" : "controls";
      if (view === target) {
        pull.current = null;
        return;
      }
      p.target = target;
      p.el = document.getElementById(target === "player" ? "music-player" : "control-panel");
      if (!p.el) return;
      p.el.style.transition = "none";
      p.el.style.visibility = "visible";
    }

    p.progress = Math.min(1, Math.max(0, inward / PULL_FULL));
    const offset = (1 - p.progress) * PULL_TRAVEL * (edge === "top" ? -1 : 1);
    p.el.style.opacity = String(p.progress);
    p.el.style.transform = `translateY(${offset.toFixed(1)}px)`;
  };

  if (!compact) return null;

  const title = nowPlaying.title;

  return (
    <div
      className={`statusbar statusbar--${edge}${solid ? " statusbar--solid" : ""}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={() => release(true)}
      onTouchCancel={() => release(false)}
    >
      <button
        type="button"
        className={`statusbar-track${playerOpen ? " statusbar-track--open" : ""}`}
        onClick={toggleMusicPlayer}
        aria-expanded={playerOpen}
        aria-controls="music-player"
        aria-label={title ? `${title} — ${t.openPlayer}` : t.openPlayer}
      >
        <span
          className={`statusbar-track-icon${nowPlaying.playing ? " statusbar-track-icon--playing" : ""}`}
          aria-hidden="true"
        >
          <Icon name="music" size={14} />
        </span>
        <Marquee className="statusbar-track-title">{title ?? t.noTrack}</Marquee>
      </button>
      <button
        type="button"
        className={`statusbar-rest${controlsOpen ? " statusbar-rest--open" : ""}`}
        onClick={toggleControlPanel}
        aria-expanded={controlsOpen}
        aria-controls="control-panel"
        aria-label={controlsOpen ? ct.closeControls : ct.controls}
      >
        <StatusBadge expanded />
        <PerfIndicator variant="icon" passive />
        <StatusClock passive />
      </button>
    </div>
  );
}

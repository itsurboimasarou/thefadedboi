import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Icon from "../ui/Icons";
import Marquee from "../ui/Marquee";
import StatusBadge from "../widgets/StatusBadge";
import StatusClock from "../widgets/StatusClock";
import PerfIndicator from "../widgets/PerfIndicator";
import { useDock } from "../controls/HuBarDock";
import { useCompact } from "@/lib/functions/useHuBarFit";
import { useMusicPlayback } from "@/lib/musicState";
import { toggleControlPanel, toggleMusicPlayer, usePanelView } from "@/lib/panels";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi, statusBarUi as ui } from "@/lib/ui-strings";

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
  const { pathname } = useRouter();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    if (!compact) return;
    let queued = 0;
    const read = () => {
      queued = 0;
      const scroller = document.documentElement.classList.contains("no-scroll")
        ? document.querySelector(".main")
        : document.scrollingElement;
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

  if (!compact) return null;

  const title = nowPlaying.title;

  return (
    <div className={`statusbar statusbar--${edge}${solid ? " statusbar--solid" : ""}`}>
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
